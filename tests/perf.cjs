// Resource check: plays the first levels as an Android phone (Phaser's one-texture batches, as on
// a phone) and reports, per level, what the game holds and what it costs. Exits 1 if anything
// is over the limits below, which sit a little above what the game measures today.
//   node perf.cjs          levels 1 to 5 (trucks from 3)
//   node perf.cjs 8        more levels
//   node perf.cjs 5 18     five levels from level 18 on (the later obstacles)
//   node perf.cjs 5 18 hard  the same on the hard road
//   NH_HTML=path           another copy of the page (inside the project folder)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require(path.join(__dirname, 'node_modules', 'playwright'));
const ROOT = path.resolve(__dirname, '..'), PHASER = path.join(__dirname, 'node_modules', 'phaser', 'dist', 'phaser.min.js');
const PAGE = process.env.NH_HTML ? path.relative(ROOT, path.resolve(process.env.NH_HTML)) : 'index.html';
const LEVELS = +(process.argv[2] || 5), FROM = +(process.argv[3] || 1), HARD = process.argv[4] === 'hard', PLAY = 7000;
const LIMIT = {
  texMB: 24,        // canvas textures, counted at their stored size (19 from level 3, 23 once every obstacle has been drawn)
  heapMB: 48,       // JS heap after a full GC (31 to 41)
  contexts: 1,      // AudioContexts: Phaser makes none of its own (audio.noAudio)
  forever: 5,       // oscillators never stopped: the five LFOs of the mix
  links: 0,         // shader programs linked after the title screen (all are warmed at boot)
  images: 24,       // images made per second of play (2 to 9: hazards; about 19 on the first level, while the pools fill)
  draws: 120,       // WebGL draw calls a frame with one texture per batch (80 to 105)
  late: 5           // sequencer steps played late
};
const UA = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

(async () => {
  const srv = await new Promise(r => { const s = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : 'application/javascript' }); fs.createReadStream(f).pipe(res);
  }).listen(0, () => r(s)); });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, userAgent: UA });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => {
    const P = window.__perf = { links: 0, draws: 0, ctx: 0, live: new Set() };
    const gc = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...a) {
      const c = gc.call(this, type, ...a);
      if (c && /webgl/.test(type) && !c.__perf) { c.__perf = true;
        const lp = c.linkProgram, de = c.drawElements;
        c.linkProgram = function (...x) { P.links++; return lp.apply(this, x); };
        c.drawElements = function (...x) { P.draws++; return de.apply(this, x); }; }
      return c; };
    const AC = window.AudioContext; window.AudioContext = function (...a) { P.ctx++; return new AC(...a); }; window.AudioContext.prototype = AC.prototype;
    const S = AudioScheduledSourceNode.prototype, st = S.start, sp = S.stop;
    S.start = function (...a) { if (!(this.context instanceof OfflineAudioContext)) { P.live.add(this); this.addEventListener('ended', () => P.live.delete(this)); } return st.apply(this, a); };
    S.stop = function (...a) { this.__stopped = true; return sp.apply(this, a); };
  });
  await page.route('**/phaser.min.js', r => r.fulfill({ path: PHASER, contentType: 'application/javascript' }));
  await page.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}`);
  await page.waitForFunction(() => window.__game && window.__game.scene.keys.drive && window.__game.scene.keys.drive.car);
  await page.waitForTimeout(1000);
  await page.evaluate(([from, hard]) => {
    const s = window.__game.scene.keys.drive, P = window.__perf;
    P.links0 = P.links; P.images = 0;
    const ai = s.add.image; s.add.image = function (...a) { P.images++; return ai.apply(this, a); };
    s.starsWon = Object.fromEntries([...Array(window.__levels.length)].map((_, i) => [i, 3])); s.refreshGarage(); s.lvlSel = from; s.drive(hard); s.shield = 1e9;
    // a driver who changes lane now and then, so tapes are taken and things get hit
    setInterval(() => { if (s.state === 'play') s.steer(Math.random() < 0.5 ? -1 : 1); }, 900);
  }, [FROM - 1, HARD]);

  const rows = [];
  for (let n = 0; n < LEVELS; n++) {
    await page.waitForTimeout(1500);   // past the level's own start
    await page.evaluate(() => { const P = window.__perf, G = window.__game; P.d0 = P.draws; P.f0 = G.loop.frame; P.i0 = P.images; P.t0 = performance.now(); });
    await page.waitForTimeout(PLAY);
    rows.push(await page.evaluate(() => {
      if (window.gc) window.gc();
      const P = window.__perf, G = window.__game, s = G.scene.keys.drive, T = G.textures;
      let px = 0; T.getTextureKeys().forEach(k => { const src = T.get(k).source[0]; if (src) px += src.width * src.height; });
      const secs = (performance.now() - P.t0) / 1000, late = /late steps (\d+)/.exec(window.__music.info);
      return { level: s.level + 1, fps: Math.round(G.loop.actualFps), draws: Math.round((P.draws - P.d0) / Math.max(1, G.loop.frame - P.f0)),
        images: +((P.images - P.i0) / secs).toFixed(1), texMB: +(px * 4 / 1048576).toFixed(1), heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1),
        contexts: P.ctx, forever: [...P.live].filter(n => !n.__stopped).length, links: P.links - P.links0, late: late ? +late[1] : 0, children: s.children.list.length };
    }));
    await page.evaluate(() => { const s = window.__game.scene.keys.drive; s.levelDist = s.len - 20; });
    await page.waitForFunction(() => window.__game.scene.keys.drive.state === 'clear', null, { timeout: 30000 });
    await page.waitForTimeout(2000);
    await page.evaluate(h => { const s = window.__game.scene.keys.drive; s.nextLevel(h); s.shield = 1e9; }, HARD);
  }

  const keys = ['level', 'fps', 'draws', 'images', 'texMB', 'heapMB', 'contexts', 'forever', 'links', 'late', 'children'];
  console.log(keys.map(k => k.padStart(9)).join(''));
  rows.forEach(r => console.log(keys.map(k => String(r[k]).padStart(9)).join('')));
  const bad = [];
  rows.forEach(r => Object.keys(LIMIT).forEach(k => { if (r[k] > LIMIT[k]) bad.push(`level ${r.level}: ${k} ${r[k]} (limit ${LIMIT[k]})`); }));
  errors.forEach(e => bad.push('page error: ' + e));
  bad.forEach(b => console.log('FAIL ' + b));
  console.log(bad.length ? 'perf check failed' : 'perf check passed');
  await browser.close(); srv.close();
  process.exit(bad.length ? 1 : 0);
})();
