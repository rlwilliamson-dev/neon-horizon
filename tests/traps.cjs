// Fairness check for the spawner. Fast-forwards through the levels from level 1 with nobody in the way
// (30 minutes reaches about level 25, so every theme and the trucks and cutters are covered),
// records every hazard and tape as it reaches the car's line, and then asks two things:
//   - roadworks: does anything arrive in the lane the arrow points to while the closure passes, or,
//     for a middle closure, in the lane on the other side (cut off by the cones)?
//   - could a player who knows everything coming avoid every hazard, moving one lane per 1.5 units
//     of distance (about the fastest lane change), or per 3 units (a comfortable one)?
// Fails (exit 1) on an arrow-lane hazard or on anything unavoidable at 1.5 units.
//
//   node traps.cjs        30 minutes of driving, about 6 s
//   node traps.cjs 60     an hour
//
// NH_HTML=path tests another copy of the page. CHROME_PATH works as in playtest.cjs.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), PH = path.join(__dirname, 'node_modules/phaser/dist/phaser.min.js');
const MIN = +(process.argv[2] || 30);
(async () => {
  const srv = http.createServer((q, r) => { const f = q.url.startsWith('/index.html') && process.env.NH_HTML ? process.env.NH_HTML : path.join(ROOT, q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-gl=swiftshader', '--enable-webgl'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.route('**/phaser.min.js', r => r.fulfill({ path: PH, contentType: 'application/javascript' }));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.waitForFunction(() => window.__game && window.__game.scene.keys.drive && window.__game.scene.keys.drive.car);
  const res = await p.evaluate(async (MIN) => {
    const s = __game.scene.keys.drive; s.startRun(); __game.scene.pause('drive');
    let wid = 0; const works = [], ev = []; const orig = s.spawnWorks.bind(s);
    s.spawnWorks = () => { const n0 = s.objs.length, ok = orig(); if (ok) { wid++; s.objs.slice(n0).forEach(o => o.wid = wid); } return ok; };
    const LANES = [-220, 0, 220];
    let t = 0;
    for (let f = 0; f < MIN * 60 * 60; f++) {
      s.carX = 1e5; t += 16.7; s.update(t, 16.7);
      if (s.state === 'clear') { s.clearRoad(true); s.state = 'play'; s.levelDist = 0; s.newLevel(); s.setLevel(s.level + 1, true); s.nextSpawn = s.dist + 16; }
      for (const o of s.objs) if (!o.rec && o.z <= 1.192 + 0.08) {
        o.rec = true;
        const ls = [0, 1, 2].filter(l => Math.abs(o.X - LANES[l]) < 140);
        ev.push({ d: s.dist, ls, type: o.type, wid: o.wid || 0, works: o.works || 0, v: s.v, car: !!o.car, lv: s.level });
      }
    }
    return { ev, dist: s.dist, level: s.level };
  }, MIN);
  await b.close(); srv.close();
  const { ev } = res, haz = ev.filter(e => e.type === 'hazard');
  // closures
  const ids = [...new Set(haz.filter(e => e.wid).map(e => e.wid))];
  let armed = 0, other = 0, n = 0, mid = 0; const windows = [];
  for (const id of ids) {
    const pcs = haz.filter(e => e.wid === id), board = pcs.find(e => e.works);
    if (!board) continue; n++;
    const A = board.ls[0], B = A + board.works, d0 = board.d - 1, d1 = Math.max(...pcs.map(e => e.d)) + 1; windows.push([d0 - 2, d1 + 2]);
    const near = haz.filter(e => e.wid !== id && e.d >= d0 && e.d <= d1);
    if (near.some(e => e.ls.includes(B))) armed++;
    if (A === 1) { mid++; const C = 1 - board.works; if (near.some(e => e.ls.includes(C))) other++; }
  }
  // perfect player: reachable lanes, one lane step per DELTA units
  const dp = DELTA => {
    let R = 7, last = haz[0].d, traps = 0, inWorks = 0; const at = {};
    const sorted = haz.slice().sort((a, b) => a.d - b.d);
    for (const e of sorted) {
      for (let k = 0, steps = Math.min(2, Math.floor((e.d - last) / DELTA)); k < steps; k++) R |= ((R << 1) | (R >> 1)) & 7;
      last = e.d;
      e.ls.forEach(l => { R &= ~(1 << l); });
      if (!R) { traps++; R = 7; if (windows.some(([a, z]) => e.d >= a && e.d <= z)) inWorks++; const k = Math.floor(e.lv / 25); at[k] = (at[k] || 0) + 1; }
    }
    // where they fall, by 25 levels (1 to 25, 26 to 50, ...), against the hazards that came in each
    const all = {}; for (const e of sorted) { const k = Math.floor(e.lv / 25); all[k] = (all[k] || 0) + 1; }
    return traps + ' (' + inWorks + ' during roadworks; levels ' + Object.keys(all).sort((a, b) => a - b).map(k => (k * 25 + 1) + '-' + (k * 25 + 25) + ': ' + (at[k] || 0) + ' in ' + all[k] + ' hazards').join(', ') + ')';
  };
  console.log(`${MIN} min, ${res.dist.toFixed(0)} units, levels reached ${res.level + 1}, ${haz.length} hazards, ${ev.length - haz.length} tapes, page errors ${errs.length}`);
  console.log(`closures ${n} (middle lane ${mid}); a hazard in the arrow's lane during the closure: ${armed}; in the far side of a middle closure: ${other}`);
  const fast = dp(1.5);
  console.log(`unavoidable for a perfect player, one lane per 1.5 units: ${fast}; per 3 units: ${dp(3)}`);
  const bad = armed + other + parseInt(fast) + errs.length;
  if (errs.length) console.log('page errors:', errs);
  console.log(bad ? 'traps check FAILED' : 'traps check passed');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
