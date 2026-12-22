// Runs the game in the Firefox installed on this Mac, headless with a throwaway profile, driven
// over WebDriver BiDi (built into Firefox, so nothing extra to install).
//
//   cd tests && node firefox.cjs
//
// Firefox on Android is Gecko, and Gecko's Web Audio refuses things Chromium accepts: an oscillator
// stop time past 2^23 s throws there, which leaves the music silent while the sound effects still play. Playwright's Chromium never sees that kind of bug, so this check:
//   1. opens the garage (the vamp must play) and drives from it, checking the band starts and
//      keeps stepping,
//   2. fires every sound effect, maxes the combo layers and changes song, then ends a song into
//      the vamp and starts the next one from it,
//   3. renders every song offline through the whole form, every combo layer on,
// and fails (exit 1) on any audio error or page error.
// FIREFOX_PATH overrides the binary. NH_HTML serves another copy of the page instead of index.html.

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const FIREFOX = process.env.FIREFOX_PATH || '/Applications/Firefox.app/Contents/MacOS/firefox';
const PAGE = process.env.NH_HTML || path.join(ROOT, 'index.html');
const PHASER = path.join(__dirname, 'node_modules', 'phaser', 'dist', 'phaser.min.js');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// the page with Phaser served locally, so this runs offline
function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const url = req.url.split('?')[0];
      if (url === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(fs.readFileSync(PAGE, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/phaser@[^"]+/, '/phaser.js'));
      }
      if (url === '/phaser.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return fs.createReadStream(PHASER).pipe(res); }
      res.writeHead(404); res.end();
    }).listen(0, '127.0.0.1', () => resolve(srv));
  });
}

function launch(profile) {
  // let the AudioContext start without a click, like the phone after the title tap
  fs.writeFileSync(path.join(profile, 'user.js'), 'user_pref("media.autoplay.default", 0);\nuser_pref("media.autoplay.blocking_policy", 0);\n');
  const ff = spawn(FIREFOX, ['--headless', '--no-remote', '--profile', profile, '--remote-debugging-port', '0', 'about:blank']);
  return new Promise((resolve, reject) => {
    let err = '';
    const t = setTimeout(() => reject(new Error('Firefox did not start:\n' + err)), 90000);
    ff.stderr.on('data', d => {
      err += d;
      const m = /WebDriver BiDi listening on (ws:\/\/\S+)/.exec(err);
      if (m) { clearTimeout(t); resolve({ ff, ws: m[1] }); }
    });
    ff.on('error', reject);
  });
}

function bidi(url) {
  const ws = new WebSocket(url.replace(/\/$/, '') + '/session');
  const pending = new Map(), logs = [];
  let id = 0;
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.type === 'error' ? p.reject(new Error(m.error + ': ' + m.message)) : p.resolve(m.result);
    } else if (m.method === 'log.entryAdded') logs.push(m.params);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
  });
  return new Promise((resolve, reject) => { ws.onopen = () => resolve({ ws, send, logs }); ws.onerror = () => reject(new Error('BiDi connection failed')); });
}

(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nh-firefox-'));
  const srv = await serve();
  let ff, failed = [];
  try {
    const fx = await launch(profile); ff = fx.ff;
    const { ws, send, logs } = await bidi(fx.ws);
    const caps = await send('session.new', { capabilities: {} });
    console.log('firefox', caps.capabilities.browserVersion);
    await send('session.subscribe', { events: ['log.entryAdded'] });
    const context = (await send('browsingContext.getTree')).contexts[0].context;
    // evaluate in the page; return values travel as JSON strings
    const js = async expr => {
      const r = await send('script.evaluate', { expression: expr, target: { context }, awaitPromise: true });
      if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
      return r.result.value;
    };
    const info = async () => JSON.parse(await js('JSON.stringify(window.__music.info)'));
    const step = s => +(/step (\d+)/.exec(s) || [0, 0])[1];
    const check = (what, s) => {
      const ok = /no audio errors/.test(s);
      console.log((ok ? 'ok    ' : 'FAIL  ') + what + ': ' + s.replace(/\n/g, ' | '));
      if (!ok) failed.push(what);
    };

    await send('browsingContext.navigate', { context, url: `http://127.0.0.1:${srv.address().port}/`, wait: 'complete' });
    for (let i = 0; i < 60 && !(await js("!!(window.__game && __game.scene.keys.drive && __game.scene.keys.drive.state === 'title')")); i++) await sleep(250);

    // 1. the garage starts the audio on the vamp, then DRIVE starts a song, which keeps stepping
    await js('__game.scene.keys.drive.toGarage(), 1');
    await sleep(2000);
    const g = await info();
    check('garage vamp', g);
    if (!/audio running/.test(g) || !/\(ended\)/.test(g)) { console.log('FAIL  the garage is not playing the vamp'); failed.push('garage'); }
    // nobody steers, so the car is made unbreakable: a wreck ends the song, and the checks below
    // would see that instead of what they test
    await js('__game.scene.keys.drive.drive(), __game.scene.keys.drive.shield = 1e9, 1');
    await sleep(3000);
    const a = await info();
    await sleep(2000);
    const b = await info();
    check('band starts', b);
    if (!/audio running/.test(b) || step(b) <= step(a)) { console.log('FAIL  sequencer is not advancing: step ' + step(a) + ' then ' + step(b)); failed.push('stepping'); }

    // 2. sound effects, every combo layer, a song change at the next bar line
    await js("['hit', 'tape', 'up', 'close', 'skid', 'slide', 'thud', 'wreck'].forEach(k => __music.sfx(k)); __music.release(); __music.setIntensity(3); __game.scene.keys.drive.setLevel(1, true), 1");
    await sleep(4000);
    check('sfx, layers and song change', await info());
    // a level's ending: the last chord and the vamp, then the next song from its intro
    await js("__music.finish(true), 1");
    await sleep(3000);
    const e = await info();
    check('song ending and vamp', e);
    if (!/\(ended\)/.test(e)) { console.log('FAIL  the song did not end'); failed.push('ending'); }
    await js("__game.scene.keys.drive.setLevel(2, true), 1");
    await sleep(1500);
    const n = await info();
    check('next song after the vamp', n);
    if (/\(ended\)/.test(n)) { console.log('FAIL  the next song did not start'); failed.push('next song'); }

    // 3. every song through the whole form, offline (this replaces the live graph, so it goes last)
    const count = JSON.parse(await js('JSON.stringify(__music.songs.length)'));
    for (let n = 0; n < count; n++) {
      const t0 = Date.now();
      try {
        const r = JSON.parse(await js(`__music.render(${n}, 3).then(r => { let pk = 0, ss = 0; const d = r.buffer.getChannelData(0);
          for (let i = 0; i < d.length; i++) { pk = Math.max(pk, Math.abs(d[i])); ss += d[i] * d[i]; }
          return JSON.stringify({ bars: r.bars, peak: pk, rms: Math.sqrt(ss / d.length) }); })`));
        const db = (20 * Math.log10(r.rms)).toFixed(1), bad = !(r.rms > 0.01) || !(r.peak < 1);
        console.log(`${bad ? 'FAIL  ' : 'ok    '}render song ${String(n + 1).padStart(2)}: ${r.bars} bars, peak ${r.peak.toFixed(2)}, rms ${db} dB, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
        if (bad) failed.push('render ' + (n + 1));
      } catch (e) { console.log(`FAIL  render song ${n + 1}: ${e.message}`); failed.push('render ' + (n + 1)); }
    }
    check('after renders', await info());

    const errs = logs.filter(l => l.level === 'error');
    errs.forEach(l => console.log('page error: ' + l.text));
    if (errs.length) failed.push('page errors');
    ws.close();
  } catch (e) {
    console.log('FAIL  ' + e.message); failed.push('harness');
  } finally {
    if (ff) ff.kill();
    srv.close();
    await sleep(500);
    fs.rmSync(profile, { recursive: true, force: true });
  }
  console.log(failed.length ? 'firefox check FAILED: ' + failed.join(', ') : 'firefox check passed');
  process.exit(failed.length ? 1 : 0);
})();
