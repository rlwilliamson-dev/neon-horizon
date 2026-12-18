// Headless playtest for Neon Horizon.
//
//   cd tests && npm install && npx playwright install chromium   # first time only
//   node playtest.cjs            # screenshots go to tests/shots/
//
// Serves the project root on a local port, routes the Phaser CDN request to the
// copy in tests/node_modules (so it runs offline), then:
//   1. checks the title screen renders,
//   2. starts a run and drifts both ways,
//   3. jumps through all four levels,
//   4. drops a cone and a tape in front of the car to catch the hit and pickup animations,
//   5. dumps every car sprite frame to one sheet,
// and fails (exit 1) on any page error.
// Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(__dirname, 'shots');
const PHASER = path.join(__dirname, 'node_modules', 'phaser', 'dist', 'phaser.min.js');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.png': 'image/png', '.css': 'text/css' };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    }).listen(0, () => resolve(srv));
  });
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']
  });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/phaser.min.js', r => fs.existsSync(PHASER) ? r.fulfill({ path: PHASER, contentType: 'application/javascript' }) : r.continue());

  await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.scene.keys.drive && window.__game.scene.keys.drive.car, null, { timeout: 15000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SHOTS, '0-title.png') });

  await page.mouse.click(270, 500);
  await page.waitForTimeout(2500);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(SHOTS, '1-drift-left.png') });
  await page.waitForTimeout(900);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(SHOTS, '2-drift-right.png') });

  for (const lv of [1, 2, 3]) {
    await page.evaluate(n => window.__game.scene.keys.drive.setLevel(n, true), lv);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(SHOTS, `${lv + 2}-level${lv + 1}.png`) });
  }

  // a cone and then a tape dropped just ahead of the car in its own lane, caught mid-animation
  // (random spawns are cleared and held off, and earlier score popups left to fade, so nothing else lands in the shot)
  await page.evaluate(() => { const s = window.__game.scene.keys.drive; s.objs.forEach(o => o.spr.destroy()); s.objs = []; s.nextSpawn = Infinity; });
  await page.waitForTimeout(1000);
  for (const [name, key, type, base] of [['6-hit', 'cone', 'hazard', 1.2], ['7-pickup', 'tape', 'tape', 1.15]]) {
    await page.evaluate(([k, t, b]) => { const s = window.__game.scene.keys.drive; s.invuln = 0; s.addObj(k, s.carX, 1.6, t, b); }, [key, type, base]);
    await page.waitForTimeout(180);
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
    await page.waitForTimeout(1800);
  }

  // every car frame on one sheet: player yaw x view, then traffic views
  const sheet = await page.evaluate(() => {
    const T = window.__game.textures, keys = [];
    for (const v of ['C', 'L', 'R']) for (let k = 0; k < 5; k++) keys.push('pc' + k + v);
    for (const n of ['rosso', 'yellow', 'teal', 'pearl', 'night']) for (const v of ['L', 'C', 'R']) keys.push('t_' + n + v);
    const cw = 340, ch = 180, cols = 5, cv = document.createElement('canvas');
    cv.width = cw * cols; cv.height = ch * Math.ceil(keys.length / cols);
    const c = cv.getContext('2d'); c.fillStyle = '#1a1d3d'; c.fillRect(0, 0, cv.width, cv.height);
    keys.forEach((k, i) => c.drawImage(T.get(k).getSourceImage(), (i % cols) * cw, Math.floor(i / cols) * ch));
    return cv.toDataURL();
  });
  fs.writeFileSync(path.join(SHOTS, 'car-sprites.png'), Buffer.from(sheet.split(',')[1], 'base64'));

  const info = await page.evaluate(() => {
    const s = window.__game.scene.keys.drive;
    return { state: s.state, score: Math.floor(s.score), fps: +window.__game.loop.actualFps.toFixed(1) };
  });
  console.log('state', info);
  await browser.close();
  srv.close();
  if (errors.length) { console.error('PAGE ERRORS:\n' + errors.join('\n')); process.exit(1); }
  if (info.state !== 'play') { console.error('expected state "play", got ' + info.state); process.exit(1); }
  console.log('playtest passed, screenshots in tests/shots/');
})().catch(e => { console.error(e); process.exit(1); });
