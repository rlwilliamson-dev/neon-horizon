// Renders every song offline (intro to the end of the final chorus) in headless Chromium and
// writes tests/shots/song-N.wav, so the music can be heard without playing the game. Prints the
// loudness of each section and its energy in five bands, draws the songs as spectrograms
// (tests/shots/songs.png, sections marked) and fails on silence, clipping or a page error.
//
//   node music.cjs            every song, combo layers off
//   node music.cjs 3          the same with the combo layers at full (intensity 3)
//   node music.cjs 0 5,9-11   only songs 5 and 9 to 11 (numbered as in the printout)
//   node music.cjs end        level changes instead: each song's final chorus, its last chord,
//                             the vamp, then a song from the next level's pool from its intro
//                             (tests/shots/end-N.wav and ends.png); takes a song list too
//   node music.cjs hold       the same for a car that reaches the gate late: the final chorus, its
//                             last four bars twice more, then the ending (hold-N.wav, holds.png)
//
// Uses the same Chromium and Phaser routing as playtest.cjs (CHROME_PATH works here too).
// NH_HTML renders another copy of the page (it must be inside the project folder), NH_SR sets the
// sample rate (22050 by default) and NH_TAG is added to the file names, e.g. song-1-demo.wav.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..'), SHOTS = path.join(__dirname, 'shots');
const PHASER = path.join(__dirname, 'node_modules/phaser/dist/phaser.min.js');
const HOLD = process.argv[2] === 'hold', END = HOLD || process.argv[2] === 'end', LEVEL = END ? 0 : +(process.argv[2] || 0);
const PAGE = path.relative(ROOT, path.resolve(process.env.NH_HTML || path.join(ROOT, 'index.html'))).split(path.sep).join('/');
const SR = +process.env.NH_SR || 22050, TAG = process.env.NH_TAG || '';
const FORM = [['intro', 4], ['verse', 8], ['chorus', 8], ['breakdown', 4], ['final chorus', 8]];

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await new Promise(r => {
    const s = http.createServer((req, res) => {
      const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : 'application/javascript' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, () => r(s));
  });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/phaser.min.js', r => r.fulfill({ path: PHASER, contentType: 'application/javascript' }));
  await page.goto(`http://127.0.0.1:${srv.address().port}/${PAGE}`);
  await page.waitForFunction(() => window.__music);

  const SONGS = await page.evaluate(() => window.__music.songs);
  const pick = (process.argv[3] || `1-${SONGS.length}`).split(',').flatMap(r => { const [a, b = a] = r.split('-').map(Number); return [...Array(b - a + 1)].map((_, i) => a + i - 1); });
  const THEMES = Math.max(...SONGS.map(S => S.level)) + 1;   // the secret songs are level -1
  let bad = 0;
  for (const [row, n] of pick.entries()) {
    const t0 = Date.now();
    // in end mode, the next song comes from the next level theme's pool, a different one per row
    const pool = SONGS.map((S, i) => [S, i]).filter(([S]) => S.level === (SONGS[n].level + 1) % THEMES), m = END ? pool[n % pool.length][1] : null;
    const name = END ? `${SONGS[n].name} to ${SONGS[m].name}` : SONGS[n].name;
    const r = await page.evaluate(async ([n, level, row, rows, name, m, form, rate, late]) => {
      const out = m === null ? await window.__music.render(n, level, rate) : await window.__music.renderEnd(n, m, rate, late);
      const { buffer, bpm } = out;
      const L = buffer.getChannelData(0), R = buffer.getChannelData(1), sr = buffer.sampleRate, barLen = 240 / bpm * sr;
      // marks: [name, seconds] where each part starts; bars counted in the first song's tempo
      let at = 0; const marks = out.marks || form.map(([nm, nb]) => { const x = [nm, 0.05 + at * 240 / bpm]; at += nb; return x; });
      const bars = out.bars || Math.round((out.stop - 0.05) * sr / barLen);
      // per-bar loudness (RMS) and peak
      const rms = []; let peak = 0, nan = 0;
      for (let b = 0; b < bars; b++) {
        let e = 0; const a = Math.floor(0.05 * sr + b * barLen), z = Math.floor(0.05 * sr + (b + 1) * barLen);
        for (let i = a; i < z; i++) {
          const x = (L[i] + R[i]) / 2; if (!isFinite(x)) { nan++; continue; }
          peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); e += x * x;
        }
        rms.push(Math.sqrt(e / (z - a)));
      }
      // spectrogram: 2048-point FFTs, log frequency from 30 Hz to 11 kHz, one row of the sheet per song
      const N = 2048, W = 1200, H = 240, hop = Math.max(1, Math.floor((L.length - N) / W)), win = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
      const fft = (re, im) => {
        for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
        for (let len = 2; len <= N; len <<= 1) { const a = -2 * Math.PI / len;
          for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), u = i + k, v = u + len / 2;
            const tr = re[v] * c - im[v] * s, ti = re[v] * s + im[v] * c; re[v] = re[u] - tr; im[v] = im[u] - ti; re[u] += tr; im[u] += ti; } }
      };
      const cv = window.__sheet || (window.__sheet = Object.assign(document.createElement('canvas'), { width: W + 90, height: rows * (H + 34) }));
      const g = cv.getContext('2d'), img = g.createImageData(W, H), top = row * (H + 34) + 22;
      const ramp = [[0, 0, 4], [40, 12, 90], [140, 30, 120], [230, 90, 60], [252, 190, 70], [252, 250, 190]];
      const col = x => { x = Math.max(0, Math.min(0.999, x)) * (ramp.length - 1); const i = Math.floor(x), t = x - i; return ramp[i].map((c, k) => c + (ramp[i + 1][k] - c) * t); };
      const bandEdges = [30, 120, 500, 2000, 6000, 11000], bands = [];   // per bar, energy per band
      const dbs = new Float32Array(W * H), top99 = [], binHz = sr / N, rowBin = [...Array(H)].map((_, y) => Math.round(30 * Math.pow(11000 / 30, 1 - y / (H - 1)) / binHz));
      for (let x = 0; x < W; x++) {
        const re = new Float32Array(N), im = new Float32Array(N), o = x * hop;
        for (let i = 0; i < N; i++) re[i] = (L[o + i] + R[o + i]) / 2 * win[i];
        fft(re, im);
        const mag = k => (re[k] * re[k] + im[k] * im[k]);
        for (let y = 0; y < H; y++) { const db = 10 * Math.log10(mag(rowBin[y]) + 1e-12); dbs[y * W + x] = db; top99.push(db); }
        const b = Math.floor((o + N / 2 - 0.05 * sr) / barLen); if (b < 0 || b >= bars) continue;
        bands[b] = bands[b] || [0, 0, 0, 0, 0, 0];
        for (let k = 1; k < N / 2; k++) { const fq = k * binHz, j = bandEdges.findIndex((e, q) => fq >= e && fq < bandEdges[q + 1]); if (j >= 0) bands[b][j] += mag(k); }
        bands[b][5]++;
      }
      // colour range: from the loudest 0.5% of cells down 60 dB
      top99.sort((a, b) => b - a); const ref = top99[Math.floor(top99.length * 0.005)];
      for (let i = 0; i < W * H; i++) { const c = col((dbs[i] - ref + 60) / 60); img.data.set([c[0], c[1], c[2], 255], i * 4); }
      g.fillStyle = '#000'; g.fillRect(0, top - 22, W + 90, H + 34); g.putImageData(img, 80, top);
      g.fillStyle = '#ddd'; g.font = '14px monospace'; g.fillText(`${n + 1} ${name}  ${bpm} BPM`, 4, top - 6);
      [100, 1000, 10000].forEach(fq => { const y = top + (H - 1) * (1 - Math.log(fq / 30) / Math.log(11000 / 30)); g.fillText(fq >= 1000 ? fq / 1000 + 'k' : fq, 30, y + 4); g.fillRect(74, y, 6, 1); });
      marks.forEach(([nm, sec], i) => {
        const x = 80 + Math.round(sec * sr / hop); g.fillStyle = '#7ef'; g.fillRect(x, top - 4, 1, H + 4); if (i) g.fillText(nm.replace('final chorus', 'final').replace('breakdown', 'break'), x + 4, top - 6); });   // no first label: the name sits there
      const sheet = row === rows - 1 ? cv.toDataURL('image/png').split(',')[1] : null;

      // 16-bit stereo WAV
      const len = L.length, buf = new ArrayBuffer(44 + len * 4), v = new DataView(buf);
      const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      str(0, 'RIFF'); v.setUint32(4, 36 + len * 4, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
      v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
      str(36, 'data'); v.setUint32(40, len * 4, true);
      for (let i = 0; i < len; i++) [L[i], R[i]].forEach((x, c) => v.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, x || 0)) * 32767, true));
      let bin = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
      const parts = marks.map(([nm, sec], i) => [nm, (i + 1 < marks.length ? Math.round((marks[i + 1][1] - 0.05) * sr / barLen) : bars) - Math.round((sec - 0.05) * sr / barLen)]);
      return { wav: btoa(bin), rms, bands, sheet, peak, nan, bpm, secs: len / sr, parts };
    }, [n, LEVEL, row, pick.length, name, m, FORM, SR, HOLD ? 2 : 0]);
    const file = path.join(SHOTS, END ? `${HOLD ? "hold" : "end"}-${n + 1}${TAG}.wav` : `song-${n + 1}${LEVEL ? '-layers' : ''}${TAG}.wav`);
    fs.writeFileSync(file, Buffer.from(r.wav, 'base64'));
    const db = x => (20 * Math.log10(x || 1e-9)).toFixed(1).padStart(6);
    console.log(`\n${n + 1} ${name}  level ${SONGS[n].level + 1}  ${r.bpm} BPM  ${r.secs.toFixed(1)} s  peak ${r.peak.toFixed(3)}  rendered in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    if (!row) console.log('   (bands: dB of the mean FFT energy in 30-120 Hz, 120-500, 500-2k, 2k-6k, 6k-11k)' + (END ? '; bars in the first song\'s tempo' : ''));
    let b = 0;
    for (const [name, bars] of r.parts) {
      const part = r.rms.slice(b, b + bars), avg = Math.sqrt(part.reduce((a, x) => a + x * x, 0) / bars);
      const bd = [0, 1, 2, 3, 4].map(j => { let e = 0, c = 0; r.bands.slice(b, b + bars).forEach(v => { e += v[j]; c += v[5]; }); return (10 * Math.log10(e / c + 1e-12)).toFixed(0).padStart(4); });
      console.log(`   ${name.padEnd(13)} bars ${String(b + 1).padStart(2)}-${String(b + bars).padEnd(2)}  RMS ${db(avg)} dB  bands ${bd.join('')}   bars: ${part.map(x => db(x).trim()).join(' ')}`);
      b += bars;
    }
    if (r.sheet) fs.writeFileSync(path.join(SHOTS, END ? `${HOLD ? "holds" : "ends"}${TAG}.png` : `songs${LEVEL ? '-layers' : ''}${TAG}.png`), Buffer.from(r.sheet, 'base64'));
    if (r.nan) { console.log('   NaN samples:', r.nan); bad++; }
    if (r.peak > 0.999) { console.log('   clipping'); bad++; }
    if (Math.min(...r.rms) < 1e-3) { console.log('   a silent bar'); bad++; }
  }
  await browser.close(); srv.close();
  if (errors.length) { console.log('page errors:', errors); bad++; }
  console.log(bad ? '\nmusic check FAILED' : `\nmusic check passed, WAVs in tests/shots/`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
