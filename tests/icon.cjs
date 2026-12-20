// Draws the Android app icon and splash screen from the game's own art and puts them in the app.
//
//   npm run icons                    # from the project root; or cd tests && node icon.cjs
//
// It writes the sources to assets/, runs `capacitor-assets generate --android` for the splash
// screens, then writes the launcher icons into android/app/src/main/res itself. capacitor-assets
// makes the adaptive icon layers only 48 dp across and insets them by a sixth, so they came out
// blurry and the art designed for the full 108 dp layer shrank by a third; here each layer is
// 108 dp at every density, with no inset.
//
// It opens the game in headless Chromium so it can use the page's own code: renderCar draws
// NIGHTSHADE from its 3D model and pixelize gives everything the game's dither and 16-level colour.
// The Google Fonts request is answered with the bundled Press Start 2P, so the logo is right.
//
// Android icons are adaptive: a background layer (the sky, sun, grid and road) and a foreground
// layer (the car), each 108 dp square, of which the launcher shows a 72 dp shape and only the
// middle 66 dp circle is safe. So the car and the sun sit inside that circle. icon-only.png is
// the two together, for older Android. It also writes tests/shots/icon-preview.png: the icon full
// size, masked as a circle and a rounded square, and at launcher sizes.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets');
const SHOTS = path.join(__dirname, 'shots');
const PHASER = path.join(__dirname, 'node_modules', 'phaser', 'dist', 'phaser.min.js');
const FONT = path.join(ROOT, 'node_modules', '@fontsource', 'press-start-2p', 'files', 'press-start-2p-latin-400-normal.woff2');

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': file.endsWith('.html') ? 'text/html' : 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    }).listen(0, () => resolve(srv));
  });
}

// runs in the page
function draw() {
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  // pixelize returns the shrunk, dithered canvas; scale it back up in place, as it used to
  const px = (c, f) => { const sm = pixelize(c, f), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; x.drawImage(sm, 0, 0, sm.width * f, sm.height * f); return c; };
  const up = (c, size) => { const o = cv(size), x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, size, size); return o; };
  const S = 512, HZ = 270, VX = 256, CARY = 392, CARS_ = 0.8;
  const roadW = y => 2.1 * (y - HZ);   // half-width of the road at y: wide enough that the lane lines clear the car's wheels

  // sky, sun, ridges, grid and road
  function background(c) {
    let g = c.createLinearGradient(0, 0, 0, HZ);
    [[0, '#0a0220'], [0.42, '#2a0850'], [0.78, '#7a1470'], [1, '#d42a7c']].forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g; c.fillRect(0, 0, S, HZ);
    const r = rng(7);
    for (let k = 0; k < 26; k++) { const x = r() * S, y = r() * 170, a = 0.35 + r() * 0.6; c.fillStyle = `rgba(255,236,255,${a})`; c.fillRect(x, y, r() < 0.2 ? 5 : 3, r() < 0.2 ? 5 : 3); }
    g = c.createRadialGradient(VX, 200, 20, VX, 200, 210); g.addColorStop(0, 'rgba(255,110,170,0.55)'); g.addColorStop(1, 'rgba(255,60,160,0)');
    c.fillStyle = g; c.fillRect(0, 0, S, HZ);
    // the sun, striped below its middle with gaps that thicken toward the horizon
    const R = 100, cy = 192, sun = cv(S), s = sun.getContext('2d');
    g = s.createLinearGradient(0, cy - R, 0, cy + R);
    [[0, '#fff27a'], [0.4, '#ffb040'], [0.7, '#ff4a86'], [1, '#c0187c']].forEach(([o, col]) => g.addColorStop(o, col));
    s.fillStyle = g; s.beginPath(); s.arc(VX, cy, R, 0, Math.PI * 2); s.fill();
    s.globalCompositeOperation = 'destination-out';
    for (let k = 0, y = cy + 4; y < HZ; k++) { const h = 4 + k * 2.2; s.fillRect(0, y, S, h); y += h + 13 - k; }
    c.drawImage(sun, 0, 0, S, HZ, 0, 0, S, HZ);
    // low ridges either side of the sun, with a lit rim
    [[-1, [[0, HZ], [0, 214], [40, 196], [70, 222], [104, 204], [150, 246], [176, 238], [196, HZ]]],
     [1, [[S, HZ], [S, 220], [470, 200], [440, 226], [404, 212], [360, 248], [330, HZ]]]].forEach(([, pts]) => {
      poly(c, pts, '#24063e');
      c.strokeStyle = '#ff5ad0'; c.lineWidth = 3; c.beginPath(); pts.slice(1, -1).forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    });
    // the ground and its grid
    c.fillStyle = '#0d0120'; c.fillRect(0, HZ, S, S - HZ);
    g = c.createLinearGradient(0, HZ, 0, HZ + 60); g.addColorStop(0, 'rgba(255,60,180,0.5)'); g.addColorStop(1, 'rgba(255,60,180,0)');
    c.fillStyle = g; c.fillRect(0, HZ, S, 60);
    const grid = (w, col) => {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath();
      [1.05, 1.35, 1.8, 2.5, 3.6, 5.5, 9].forEach(z => { const y = HZ + 300 / z; c.moveTo(0, y); c.lineTo(S, y); });
      for (let i = -9; i <= 9; i++) { c.moveTo(VX + i * 6, HZ); c.lineTo(VX + i * 150, S + 40); }
      c.stroke();
    };
    grid(9, 'rgba(255,43,214,0.22)'); grid(3.5, '#ff2bd6');
    c.fillStyle = '#ff9bf0'; c.fillRect(0, HZ - 2, S, 4);
    // the road, its neon edges and the two lane lines
    poly(c, [[VX - 4, HZ], [VX + 4, HZ], [VX + roadW(S + 40), S + 40], [VX - roadW(S + 40), S + 40]], '#16102e');
    g = c.createLinearGradient(0, HZ, 0, S); g.addColorStop(0, 'rgba(255,140,200,0.35)'); g.addColorStop(0.5, 'rgba(255,140,200,0)');
    c.fillStyle = g; poly(c, [[VX - 3, HZ], [VX + 3, HZ], [VX + 40, S], [VX - 40, S]], g);
    [[12, 'rgba(0,240,255,0.25)'], [4.5, '#00f0ff']].forEach(([w, col]) => {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath();
      [-1, 1].forEach(d => { c.moveTo(VX + d * 4, HZ); c.lineTo(VX + d * roadW(S + 40), S + 40); });
      c.stroke();
    });
    c.fillStyle = '#c8f6ff';
    [-1, 1].forEach(d => [[286, 300], [318, 350], [372, 440], [470, 560]].forEach(([y0, y1]) => {
      const x0 = VX + d * roadW(y0) / 3, x1 = VX + d * roadW(y1) / 3, w0 = Math.max(2.5, (y0 - HZ) * 0.06), w1 = (y1 - HZ) * 0.06;
      poly(c, [[x0 - w0, y0], [x0 + w0, y0], [x1 + w1, y1], [x1 - w1, y1]], '#c8f6ff');
    }));
  }
  // NIGHTSHADE from behind, as the game renders it, with a shadow and the glow of its tail lights
  function car(c) {
    const f = cv(340, 180), spec = window.__cars[0].spec;
    renderCar(f.getContext('2d'), 340, 180, spec, buildCar(spec), 0, 0);
    let g = c.createRadialGradient(VX, CARY - 4, 10, VX, CARY - 4, 110);
    g.addColorStop(0, 'rgba(255,40,90,0.45)'); g.addColorStop(1, 'rgba(255,40,90,0)');
    c.save(); c.translate(0, CARY); c.scale(1, 0.32); c.fillStyle = g; c.beginPath(); c.arc(VX, 0, 110, 0, Math.PI * 2); c.fill(); c.restore();
    c.fillStyle = '#06010f'; c.beginPath(); c.ellipse(VX, CARY - 5, 70, 10, 0, 0, Math.PI * 2); c.fill();
    c.drawImage(f, VX - 170 * CARS_, CARY - 180 * CARS_, 340 * CARS_, 180 * CARS_);
  }
  const bg = cv(S), fg = cv(S);
  background(bg.getContext('2d')); car(fg.getContext('2d'));
  px(bg, 2); px(fg, 2);
  const all = cv(S); all.getContext('2d').drawImage(bg, 0, 0); all.getContext('2d').drawImage(fg, 0, 0);

  // splash: the logo over the sun and grid, on the game's background colour, kept to the middle so
  // the portrait crops Android makes from the square keep all of it
  const P = 2732, sp = cv(P), x = sp.getContext('2d');
  x.fillStyle = '#05010d'; x.fillRect(0, 0, P, P);
  const sc = cv(S); background(sc.getContext('2d')); px(sc, 2);
  const vign = cv(S), v = vign.getContext('2d');
  v.drawImage(sc, 0, 0); v.globalCompositeOperation = 'destination-in';
  const mg = v.createRadialGradient(VX, 300, 120, VX, 300, 256); mg.addColorStop(0, '#000'); mg.addColorStop(1, 'rgba(0,0,0,0)');
  v.fillStyle = mg; v.fillRect(0, 0, S, S);
  x.imageSmoothingEnabled = false; x.drawImage(vign, P / 2 - 640, P / 2 - 720, 1280, 1280);
  // textures are stored at half size; the frame's realWidth is the size the game draws them at
  const lt = window.__game.textures.get('logo'), logo = lt.getSourceImage(), lw = lt.get().realWidth, lh = lt.get().realHeight;
  x.drawImage(logo, P / 2 - lw, P / 2 - 560, lw * 2, lh * 2);

  const png = c => c.toDataURL('image/png').split(',')[1];
  // preview: full size, circle and rounded-square masks, then launcher sizes
  const pv = cv(1024 + 3 * 300 + 40, 1024), p = pv.getContext('2d');
  p.fillStyle = '#2a2a33'; p.fillRect(0, 0, pv.width, pv.height);
  const big = up(all, 1024); p.drawImage(big, 0, 0);
  const masked = (shape, size) => {
    const m = cv(size), q = m.getContext('2d'), k = size / 72, o = -18 * k;   // the launcher shows the middle 72 of 108 dp
    q.save(); q.beginPath();
    if (shape === 'circle') q.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); else rr(q, 0, 0, size, size, size * 0.24);
    q.clip(); q.imageSmoothingQuality = 'high'; q.drawImage(big, o, o, 108 * k, 108 * k); q.restore(); return m;
  };
  p.drawImage(masked('circle', 280), 1044, 20); p.drawImage(masked('square', 280), 1344, 20);
  [192, 144, 96, 48].forEach((n, k) => { p.drawImage(masked('circle', n), 1044 + k * 0 + [0, 210, 370, 480][k], 340); p.drawImage(masked('square', n), 1044 + [0, 210, 370, 480][k], 560); });
  p.drawImage(masked('circle', 280), 1644, 20);
  // the safe zone, for checking: a 66 dp circle on the full-size icon
  p.strokeStyle = 'rgba(0,255,120,0.8)'; p.lineWidth = 3; p.beginPath(); p.arc(512, 512, 512 * 66 / 108, 0, Math.PI * 2); p.stroke();
  p.strokeStyle = 'rgba(255,255,0,0.6)'; p.beginPath(); p.arc(512, 512, 512 * 72 / 108, 0, Math.PI * 2); p.stroke();
  // launcher icons per density: the two 108 dp layers, and for completeness the old single icons
  // (48 dp, the visible middle 72 dp of the layers, square and round), smoothly scaled down
  const shrink = (src, n, crop, round) => {
    const o = cv(n), q = o.getContext('2d'), k = crop ? 1024 * 72 / 108 : 1024, off = crop ? (1024 - k) / 2 : 0;
    let c = src;   // halve while that stays above the target, for a clean downscale
    for (let w = 1024; w / 2 >= n * (k / 1024) * 1.5; w /= 2) { const h = cv(w / 2), hq = h.getContext('2d'); hq.imageSmoothingQuality = 'high'; hq.drawImage(c, 0, 0, w / 2, w / 2); c = h; }
    const f = c.width / 1024;
    if (round) { q.beginPath(); q.arc(n / 2, n / 2, n / 2, 0, Math.PI * 2); q.clip(); }
    q.imageSmoothingQuality = 'high'; q.drawImage(c, off * f, off * f, k * f, k * f, 0, 0, n, n);
    return png(o);
  };
  const BIG = { fg: up(fg, 1024), bg: up(bg, 1024), all: up(all, 1024) }, mip = {};
  [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]].forEach(([d, k]) => {
    mip[d] = { fg: shrink(BIG.fg, 108 * k), bg: shrink(BIG.bg, 108 * k), square: shrink(BIG.all, 48 * k, true), round: shrink(BIG.all, 48 * k, true, true) };
  });
  return { only: png(BIG.all), fg: png(BIG.fg), bg: png(BIG.bg), splash: png(sp), preview: png(pv), mip };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await serve();
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/phaser.min.js', r => r.fulfill({ path: PHASER, contentType: 'application/javascript' }));
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css',
    body: `@font-face { font-family: 'Press Start 2P'; src: url(http://127.0.0.1:${srv.address().port}/node_modules/@fontsource/press-start-2p/files/${path.basename(FONT)}) format('woff2'); }` }));
  await page.route('https://fonts.gstatic.com/**', r => r.abort());
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await page.waitForFunction(() => window.__game && window.__game.textures.exists('logo'), null, { timeout: 15000 });
  const r = await page.evaluate(`(${draw})()`);
  const put = (name, b64) => fs.writeFileSync(name, Buffer.from(b64, 'base64'));
  put(path.join(OUT, 'icon-only.png'), r.only);
  put(path.join(OUT, 'icon-foreground.png'), r.fg);
  put(path.join(OUT, 'icon-background.png'), r.bg);
  put(path.join(OUT, 'splash.png'), r.splash);
  put(path.join(OUT, 'splash-dark.png'), r.splash);
  put(path.join(SHOTS, 'icon-preview.png'), r.preview);
  console.log('wrote assets/icon-only.png, icon-foreground.png, icon-background.png, splash.png, splash-dark.png and tests/shots/icon-preview.png');
  await browser.close(); srv.close();
  const res = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
  if (fs.existsSync(res)) {
    execFileSync('npx', ['capacitor-assets', 'generate', '--android'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
    Object.entries(r.mip).forEach(([d, m]) => {
      const dir = path.join(res, 'mipmap-' + d);
      put(path.join(dir, 'ic_launcher_foreground.png'), m.fg); put(path.join(dir, 'ic_launcher_background.png'), m.bg);
      put(path.join(dir, 'ic_launcher.png'), m.square); put(path.join(dir, 'ic_launcher_round.png'), m.round);
    });
    const xml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n' +
      '    <background android:drawable="@mipmap/ic_launcher_background" />\n    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n</adaptive-icon>\n';
    ['ic_launcher.xml', 'ic_launcher_round.xml'].forEach(f => fs.writeFileSync(path.join(res, 'mipmap-anydpi-v26', f), xml));
    fs.writeFileSync(path.join(res, 'values', 'ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#05010D</color>\n</resources>\n');
    console.log('wrote the splash screens (capacitor-assets) and the launcher icons into android/app/src/main/res');
  }
  if (errors.length) { console.log('page errors:', errors); process.exit(1); }
})();
