// Fairness check for the spawner. Fast-forwards through the levels from level 1 with nobody in the way
// (30 minutes reaches about level 25, so every theme and the trucks and cutters are covered),
// records every hazard, slick and tape as it reaches the car's line, and then asks four things:
//   - roadworks: does anything arrive in the lane the arrow points to while the closure passes, or,
//     for a middle closure, in the lane on the other side (cut off by the cones)?
//   - could a player who knows everything coming avoid every hazard, moving one lane per 1.5 units
//     of distance (about the fastest lane change), or per 3 units (a comfortable one)?
//   - slicks: does a car that skids on one, with its steering held, meet anything before it grips
//     again, or find itself with no way out after?
//   - beat rows: how far off the beat do their towers reach the car?
// Fails (exit 1) on an arrow-lane hazard, on anything unavoidable at 1.5 units, on a skid into something
// or with no way out after it, and on a beat row more than 60 ms off.
//
//   node traps.cjs        30 minutes of driving, about 6 s
//   node traps.cjs 60     an hour
//   node traps.cjs 30 10  30 minutes from level 10 on
//   node traps.cjs 30 10 hard  the same on the hard road
//
// NH_HTML=path tests another copy of the page. CHROME_PATH works as in playtest.cjs.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), PH = path.join(__dirname, 'node_modules/phaser/dist/phaser.min.js');
const MIN = +(process.argv[2] || 30), FROM = +(process.argv[3] || 1), ROAD = process.argv[4] === 'hard';
(async () => {
  const srv = http.createServer((q, r) => { const f = q.url.startsWith('/index.html') && process.env.NH_HTML ? process.env.NH_HTML : path.join(ROOT, q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-gl=swiftshader', '--enable-webgl'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.route('**/phaser.min.js', r => r.fulfill({ path: PH, contentType: 'application/javascript' }));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.waitForFunction(() => window.__game && window.__game.scene.keys.drive && window.__game.scene.keys.drive.car);
  const res = await p.evaluate(async ([MIN, FROM, ROAD]) => {
    const s = __game.scene.keys.drive; s.startRun(FROM - 1, ROAD); __game.scene.pause('drive');
    let wid = 0; const works = [], ev = [], sl = []; const orig = s.spawnWorks.bind(s);
    s.spawnWorks = () => { const n0 = s.objs.length, ok = orig(); if (ok) { wid++; s.objs.slice(n0).forEach(o => o.wid = wid); } return ok; };
    const LANES = [-220, 0, 220];
    let t = 0;
    for (let f = 0; f < MIN * 60 * 60; f++) {
      s.carX = 1e5; t += 16.7; s.update(t, 16.7);
      if (s.state === 'clear') { s.clearRoad(true); s.state = 'play'; s.levelDist = 0; s.newLevel(); s.setLevel(s.level + 1, true); s.nextSpawn = s.dist + 16; }
      for (const o of s.objs) if (!o.rec && o.z <= 1.192 + 0.08) {
        o.rec = true;
        const ls = [0, 1, 2].filter(l => Math.abs(o.X - LANES[l]) < (o.hw || 140));
        // a tower's distance from the nearest half bar of the song, in ms, as it passes the car's line
        const b = o.prop === 'eq' ? s.barAt((o.z - 1.192) / s.v) * 2 : 0;
        ev.push({ d: s.dist, ls, type: o.type, wid: o.wid || 0, works: o.works || 0, v: s.v, car: !!o.car, lv: s.level, off: o.prop === 'eq' ? (b - Math.round(b)) * 120000 / s.songBpm : null,
          kind: o.prop === 'eq' ? 'beat tower' : o.prop === 'rock' ? 'meteor' : o.prop || (o.car ? 'traffic' : o.wid ? 'roadworks' : o.spr.texture.key.replace('barrierO', 'barrier')) });
      }
      for (const o of s.slicks || []) if (!o.rec && o.z <= 1.192 + 0.08) { o.rec = true; sl.push({ d: s.dist, li: o.li, v: s.v, lv: s.level }); }
    }
    return { ev, sl, dist: s.dist, level: s.level };
  }, [MIN, FROM, ROAD]);
  await b.close(); srv.close();
  const { ev, sl } = res, haz = ev.filter(e => e.type === 'hazard');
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
  // a car that skids: SKID seconds in the slick's lane from anywhere on it, then one lane per 1.5 units
  // (both lengths read from the page's own constants)
  const src = fs.readFileSync(process.env.NH_HTML || path.join(ROOT, 'index.html'), 'utf8'), num = k => +(src.match(new RegExp('\\b' + k + ' = ([\\d.]+)')) || [0, 0])[1];
  const SLICK = num('SLICK'), SKID = num('SKID'); let into = 0, stuck = 0;
  for (const k of sl) {
    const end = k.d + SLICK + SKID * k.v, next = haz.filter(e => e.d > k.d - 0.5 && e.d < end + 25);
    if (next.some(e => e.d <= end && e.ls.includes(k.li))) { into++; continue; }
    let R = 1 << k.li, last = end;
    for (const e of next) { if (e.d <= end) continue;
      for (let j = 0, n = Math.min(2, Math.floor((e.d - last) / 1.5)); j < n; j++) R |= ((R << 1) | (R >> 1)) & 7;
      last = e.d; e.ls.forEach(l => { R &= ~(1 << l); }); if (!R) { stuck++; break; } }
  }
  if (sl.length) console.log(`slicks ${sl.length}; a skid into a hazard: ${into}; no way out after a skid: ${stuck}`);
  const beats = haz.filter(e => e.off !== null).map(e => Math.abs(e.off)).sort((a, b) => a - b), late = beats.filter(x => x > 60).length;
  if (beats.length) console.log(`beat towers ${beats.length}; off the beat by ${beats[beats.length >> 1].toFixed(0)} ms (median), ${beats[beats.length - 1].toFixed(0)} ms at worst`);
  const kinds = {}; haz.forEach(e => { kinds[e.kind] = (kinds[e.kind] || 0) + 1; });
  console.log('hazards by kind: ' + Object.keys(kinds).sort((a, b) => kinds[b] - kinds[a]).map(k => k + ' ' + kinds[k]).join(', '));
  const bad = armed + other + parseInt(fast) + into + stuck + late + errs.length;
  if (errs.length) console.log('page errors:', errs);
  console.log(bad ? 'traps check FAILED' : 'traps check passed');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
