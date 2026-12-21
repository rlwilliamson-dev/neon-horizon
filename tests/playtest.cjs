// Headless playtest for Neon Horizon.
//
//   cd tests && npm install && npx playwright install chromium   # first time only
//   node playtest.cjs            # screenshots go to tests/shots/
//
// Serves the project root on a local port, routes the Phaser CDN request to the
// copy in tests/node_modules (so it runs offline), then:
//   1. checks the title screen and the garage render, and drives from the garage (its GARAGE and DRIVE plates),
//   2. drifts both ways,
//   3. shows every theme, 25 to a sheet (4-themes.png, 4-themes-2.png),
//   4. drops a cone and a tape in front of the car to catch the hit and pickup animations,
//   5. freezes a lineup of every hazard type at several depths (trucks and a signalling cutter
//      included), then a roadworks closure,
//   6. drives up to the finish gate, shows the results, then wrecks the car and retries,
//   7. clears the lap's last level (50) into its ending (13-ending, 14-ending-card) and drives on into lap 2,
//   8. dumps the driven car's frames, traffic and every truck kind (car-sprites.png), every
//      playable car from behind (car-rears.png), the garage's side views and every theme's
//      scenery to sheets,
//   9. plays the studio ident in a second page and pins nine of its frames to a sheet (15-ident.png),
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
  // the game keeps its textures at half size (see tex() in index.html): __tex(key) gives one back
  // at the size the game draws it, for the sprite sheets below
  await page.addInitScript(() => { window.__tex = k => { const t = window.__game.textures.get(k), im = t.getSourceImage(), f = t.get();
    if (im.width === f.realWidth) return im;
    const c = document.createElement('canvas'); c.width = f.realWidth; c.height = f.realHeight;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, c.width, c.height); return c; }; });
  await page.route('**/phaser.min.js', r => fs.existsSync(PHASER) ? r.fulfill({ path: PHASER, contentType: 'application/javascript' }) : r.continue());

  await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.scene.keys.drive && window.__game.scene.keys.drive.car, null, { timeout: 15000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SHOTS, '0-title.png') });

  // the title's GARAGE plate opens the garage (a fresh profile: level 1 and the first car), then DRIVE
  await page.mouse.click(102, 804);
  await page.waitForTimeout(700);
  if (await page.evaluate(() => window.__game.scene.keys.drive.state) !== 'garage') throw new Error('the GARAGE plate did not open the garage');
  await page.screenshot({ path: path.join(SHOTS, '1-garage.png') });
  await page.mouse.click(342, 892);
  await page.waitForTimeout(300);
  // nobody steers here, so the shield is made unbreakable until the wreck test below
  await page.evaluate(() => { window.__game.scene.keys.drive.shield = 1e9; });
  await page.waitForTimeout(2200);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(SHOTS, '2-drift-left.png') });
  await page.waitForTimeout(900);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(SHOTS, '3-drift-right.png') });

  // every theme, a second into it, 25 to a sheet of 5 x 5 (each at 40%): 4-themes for levels 1 to 25,
  // 4-themes-2 for 26 to 50
  const NLV = await page.evaluate(() => window.__levels.length);
  for (let sheet = 0; sheet * 25 < NLV; sheet++) {
  const themeShots = [];
  for (let lv = sheet * 25; lv < Math.min(NLV, sheet * 25 + 25); lv++) {
    await page.evaluate(n => window.__game.scene.keys.drive.setLevel(n, true), lv);
    await page.waitForTimeout(1000);
    themeShots.push((await page.screenshot()).toString('base64'));
  }
  const themes = await page.evaluate(async shots => {
    const cw = 216, ch = 384, cv = document.createElement('canvas'); cv.width = cw * 5; cv.height = ch * 5;
    const c = cv.getContext('2d');
    for (let i = 0; i < shots.length; i++) {
      const im = new Image(); im.src = 'data:image/png;base64,' + shots[i]; await im.decode();
      c.drawImage(im, (i % 5) * cw, Math.floor(i / 5) * ch, cw, ch);
    }
    return cv.toDataURL();
  }, themeShots);
  fs.writeFileSync(path.join(SHOTS, '4-themes' + (sheet ? '-' + (sheet + 1) : '') + '.png'), Buffer.from(themes.split(',')[1], 'base64'));
  }
  await page.evaluate(() => window.__game.scene.keys.drive.setLevel(2, true));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(SHOTS, '5-level3.png') });

  // a cone and then a tape dropped just ahead of the car in its own lane, caught mid-animation
  // (random spawns are cleared and held off, and earlier score popups left to fade, so nothing else lands in the shot)
  await page.evaluate(() => { const s = window.__game.scene.keys.drive; s.objs.forEach(o => o.spr.destroy()); s.objs = []; s.nextSpawn = Infinity; });
  await page.waitForTimeout(1000);
  for (const [name, key, type, base] of [['6-hit', 'cone', 'hazard', 1.2], ['7-pickup', 'tape', 'tape', 1.3]]) {
    await page.evaluate(([k, t, b]) => { const s = window.__game.scene.keys.drive; s.invuln = 0; s.addObj(k, s.carX, 1.6, t, b); }, [key, type, base]);
    await page.waitForTimeout(180);
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
    await page.waitForTimeout(1800);
  }

  // every hazard type at several depths, scene frozen, to check how early each one reads
  await page.evaluate(() => {
    const s = window.__game.scene.keys.drive;
    s.objs.forEach(o => o.spr.destroy()); s.objs = [];
    [['cone', 0, 4, 'hazard', 1.2], ['cone', 0, 9, 'hazard', 1.2], ['cone', 0, 16, 'hazard', 1.2], ['cone', 0, 25, 'hazard', 1.2],
     ['barrier', 220, 6, 'hazard', 1.1], ['barrier', 220, 14, 'hazard', 1.1], ['tape', 220, 10, 'tape', 1.3], ['tape', 0, 6.5, 'tape', 1.3]]
      .forEach(([k, X, z, t, b]) => s.addObj(k, X, z, t, b));
    s.addCar('rosso', 0, 3, 0.6); s.addCar('van', 0, 21, 0.6);
    // one car halfway through a lane change, turn signal lit; a tanker close in the right lane (side on)
    // and a container truck further off in the left; a cutter in the right lane signalling left
    const y = s.addCar('yellow', 0, 12, 0.6); y.lc = { li: 0, x0: -220, z0: 14, dir: 1 }; y.li = 1; y.X = -110;
    s.addCar('tanker', 2, 2.6, 0.45); s.addCar('box', 0, 14, 0.45);
    const cut = s.addCar('pearl', 2, 26, 0.6); cut.cut = true; cut.sig = { dir: -1, z: 0 };
    const now = s.time.now; s.time.now = 300; s.objs.forEach(o => s.place(o)); s.time.now = now;
    window.__game.scene.pause('drive');
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '8-hazards.png') });

  // a roadworks closure pulled up close, so the arrow board and the line of cones are in view
  await page.evaluate(() => {
    const s = window.__game.scene.keys.drive;
    s.objs.forEach(o => o.spr.destroy()); s.objs = [];
    s.spawnWorks(); s.objs.forEach(o => { o.z -= 24; s.place(o); });
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '9-roadworks.png') });
  await page.evaluate(() => { window.__game.scene.resume('drive'); });

  // the finish gate on its way in, the results after it (no hits, so three stars), then a wreck and a retry
  await page.evaluate(() => { const s = window.__game.scene.keys.drive; s.objs.forEach(o => o.spr.destroy()); s.objs = []; s.stat.hits = 0; s.levelDist = s.len - 4; });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SHOTS, '10-finish.png') });
  await page.waitForFunction(() => window.__game.scene.keys.drive.state === 'clear', null, { timeout: 5000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(SHOTS, '11-clear.png') });
  await page.waitForTimeout(400);
  await page.mouse.click(270, 600);
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const s = window.__game.scene.keys.drive; s.shield = 1; s.invuln = 0; s.addObj('cone', s.carX, 1.6, 'hazard', 1.2); });
  await page.waitForFunction(() => window.__game.scene.keys.drive.state === 'wrecked', null, { timeout: 5000 });
  await page.waitForTimeout(1700);
  await page.screenshot({ path: path.join(SHOTS, '12-wrecked.png') });
  await page.mouse.click(270, 500);
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.__game.scene.keys.drive.shield = 1e9; });

  // the end of a lap: its last level cleared leads to the roll of the lap's levels, then the last card,
  // and a tap from there drives on into lap 2
  await page.evaluate(n => { const s = window.__game.scene.keys.drive; s.endSeen = []; s.objs.forEach(o => o.spr.destroy()); s.objs = []; s.setLevel(n - 1, true); }, NLV);
  // the level is timed once its song's clock starts (songT), which waits for the old song's bar line:
  // jumping to the gate before that left the level re-timed to the whole song, and the test timed out
  await page.waitForFunction(() => window.__game.scene.keys.drive.songT !== null, null, { timeout: 6000 });
  await page.waitForTimeout(300);
  await page.evaluate(() => { const s = window.__game.scene.keys.drive; s.objs.forEach(o => o.spr.destroy()); s.objs = []; s.levelDist = s.len - 3; });
  await page.waitForFunction(() => window.__game.scene.keys.drive.state === 'clear', null, { timeout: 8000 });
  await page.waitForTimeout(2000);
  await page.mouse.click(270, 600);
  await page.waitForTimeout(4000);
  if (await page.evaluate(() => window.__game.scene.keys.drive.state) !== 'ending') throw new Error('level ' + NLV + ' did not lead to the ending');
  await page.screenshot({ path: path.join(SHOTS, '13-ending.png') });
  await page.mouse.click(270, 600);
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SHOTS, '14-ending-card.png') });
  await page.mouse.click(270, 600);
  await page.waitForTimeout(1500);
  if (await page.evaluate(() => window.__game.scene.keys.drive.level) !== NLV) throw new Error('the ending did not drive on into lap 2');
  await page.evaluate(() => { window.__game.scene.keys.drive.shield = 1e9; });

  // every car frame on one sheet: the player's yaw x view, then traffic views, then trucks
  const sheet = await page.evaluate(() => {
    const s = window.__game.scene.keys.drive, T = window.__game.textures, keys = [];
    for (const v of ['C', 'L', 'R']) for (let k = 0; k < 5; k++) keys.push(s.carKey + k + v);
    for (const n of Object.keys(window.__traffic)) for (const v of ['L', 'C', 'R']) keys.push('t_' + n + v);
    const cw = 340, ch = 180, cols = 5, rows = Math.ceil(keys.length / cols), cv = document.createElement('canvas');
    const tk = Object.keys(window.__trucks).flatMap(n => ['C', 'L'].map(v => 't_' + n + v));
    const th = window.__tex(tk[0]).height; cv.width = cw * cols; cv.height = ch * rows + th * Math.ceil(tk.length / 4);
    const c = cv.getContext('2d'); c.fillStyle = '#1a1d3d'; c.fillRect(0, 0, cv.width, cv.height);
    keys.forEach((k, i) => c.drawImage(window.__tex(k), (i % cols) * cw, Math.floor(i / cols) * ch));
    tk.forEach((k, i) => c.drawImage(window.__tex(k), (i % 4) * 400, ch * rows + th * Math.floor(i / 4)));
    return cv.toDataURL();
  });
  fs.writeFileSync(path.join(SHOTS, 'car-sprites.png'), Buffer.from(sheet.split(',')[1], 'base64'));

  // every playable car from behind, straight and turning, as driven (each car's frames are made here)
  const rears = await page.evaluate(() => {
    const s = window.__game.scene.keys.drive, T = window.__game.textures, cv = document.createElement('canvas');
    window.__cars.forEach(car => carFrames(s, car));
    cv.width = 340 * 3; cv.height = 180 * window.__cars.length;
    const c = cv.getContext('2d'); c.fillStyle = '#1a1d3d'; c.fillRect(0, 0, cv.width, cv.height);
    window.__cars.forEach((car, i) => ['2C', '4C', '0R'].forEach((f, j) => c.drawImage(window.__tex('p' + car.id + f), j * 340, i * 180)));
    return cv.toDataURL();
  });
  fs.writeFileSync(path.join(SHOTS, 'car-rears.png'), Buffer.from(rears.split(',')[1], 'base64'));

  // the garage's side views of the cars
  const sides = await page.evaluate(() => {
    const T = window.__game.textures, cv = document.createElement('canvas'), ids = T.getTextureKeys().filter(k => k.startsWith('side_'));
    const im0 = window.__tex(ids[0]), cw = im0.width, ch = im0.height;
    cv.width = cw * 2; cv.height = ch * Math.ceil(ids.length / 2);
    const c = cv.getContext('2d'); c.fillStyle = '#140a24'; c.fillRect(0, 0, cv.width, cv.height);
    ids.forEach((k, i) => c.drawImage(window.__tex(k), (i % 2) * cw, Math.floor(i / 2) * ch));
    return cv.toDataURL();
  });
  fs.writeFileSync(path.join(SHOTS, 'garage-cars.png'), Buffer.from(sides.split(',')[1], 'base64'));

  // scenery at half size: one row per theme, its four trees on its own ground, then its sky and
  // mountain ranges, 25 themes to a sheet (scenery, then scenery-2). Only the current theme's textures
  // exist, so each is shown in turn.
  for (let sheet = 0; sheet * 25 < NLV; sheet++) {
  const scenery = await page.evaluate(([from, to]) => {
    const s = window.__game.scene.keys.drive, T = window.__game.textures, pw = 160, ph = 170, cv = document.createElement('canvas');
    cv.width = pw * 4 + 270; cv.height = ph * (to - from);
    const c = cv.getContext('2d'), was = s.themeI;
    for (let i = from; i < to; i++) {
      s.applyTheme(i); const y = (i - from) * ph;
      c.fillStyle = '#' + s.theme.ground.toString(16).padStart(6, '0'); c.fillRect(0, y, cv.width, ph);
      ['palmA', 'palmB', 'palmC', 'palmD'].forEach((k, j) => c.drawImage(window.__tex(k + i), j * pw, y, pw, ph));
      c.drawImage(window.__tex('sky' + i), 0, 340 - 260, 540, 260, pw * 4, y, 270, 130);
      const o = window.__tex('orb' + i), sc = s.orbBase * 0.5;
      c.save(); c.beginPath(); c.rect(pw * 4, y, 270, 130 + 20); c.clip();
      c.drawImage(o, pw * 4 + 135 - 90 * sc, y + (s.orb.y - 80) / 2 - 90 * sc + 0, 180 * sc, 180 * sc); c.restore();
      c.drawImage(window.__tex('mtn' + i), pw * 4, y + 135 - 95, 270, 95);
    }
    s.applyTheme(was);
    return cv.toDataURL();
  }, [sheet * 25, Math.min(NLV, sheet * 25 + 25)]);
  fs.writeFileSync(path.join(SHOTS, 'scenery' + (sheet ? '-' + (sheet + 1) : '') + '.png'), Buffer.from(scenery.split(',')[1], 'base64'));
  }

  const info = await page.evaluate(() => {
    const s = window.__game.scene.keys.drive;
    return { state: s.state, score: Math.floor(s.score), fps: +window.__game.loop.actualFps.toFixed(1) };
  });
  console.log('state', info);

  // the studio ident (off under automation, so turned on with ?ident), pinned at moments through
  // its warm-up, hold and switch-off, the middle of each frame on one sheet (15-ident.png)
  const ip = await browser.newPage({ viewport: { width: 540, height: 960 } });
  ip.on('pageerror', e => errors.push(String(e)));
  await ip.route('**/phaser.min.js', r => fs.existsSync(PHASER) ? r.fulfill({ path: PHASER, contentType: 'application/javascript' }) : r.continue());
  await ip.goto(url + '?ident');
  await ip.waitForFunction(() => window.__ident);
  const frames = [];
  for (const t of [0.18, 0.3, 0.6, 1.0, 1.1]) { await ip.evaluate(t => window.__ident.pin('on', t), t); await ip.waitForTimeout(50); frames.push(await ip.screenshot()); }
  await ip.evaluate(() => window.__ident.pin('hold', 0)); await ip.waitForTimeout(50); frames.push(await ip.screenshot());
  await ip.waitForFunction(() => window.__ident.phase === 'off', null, { timeout: 20000 });
  for (const t of [0.06, 0.4, 0.52]) { await ip.evaluate(t => window.__ident.pin('off', t), t); await ip.waitForTimeout(50); frames.push(await ip.screenshot()); }
  await ip.evaluate(() => window.__ident.go());
  await ip.waitForFunction(() => window.__ident.phase === 'done', null, { timeout: 3000 });
  const isheet = await ip.evaluate(async list => {
    const ims = await Promise.all(list.map(b => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + b; })));
    const w = ims[0].width, y0 = Math.round(ims[0].height * 0.3), h = Math.round(ims[0].height * 0.4), c = document.createElement('canvas');
    c.width = w * 3; c.height = h * 3; const x = c.getContext('2d');
    ims.forEach((im, i) => x.drawImage(im, 0, y0, w, h, (i % 3) * w, Math.floor(i / 3) * h, w, h));
    return c.toDataURL();
  }, frames.map(b => b.toString('base64')));
  fs.writeFileSync(path.join(SHOTS, '15-ident.png'), Buffer.from(isheet.split(',')[1], 'base64'));

  await browser.close();
  srv.close();
  if (errors.length) { console.error('PAGE ERRORS:\n' + errors.join('\n')); process.exit(1); }
  if (info.state !== 'play') { console.error('expected state "play", got ' + info.state); process.exit(1); }
  console.log('playtest passed, screenshots in tests/shots/');
})().catch(e => { console.error(e); process.exit(1); });
