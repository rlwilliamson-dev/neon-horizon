// Builds www/, the copy of the game that goes into the Android app (Capacitor's webDir).
// index.html stays the one source; this only swaps its two network loads for bundled files, so the
// app runs offline: Phaser from node_modules instead of the jsDelivr CDN, and Press Start 2P from
// @fontsource instead of Google Fonts. It stops if either tag has changed and was not found.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'www');
const font = 'press-start-2p-latin-400-normal.woff2';
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const swap = (re, to, what) => {
  if (!re.test(html)) throw new Error('build-web: could not find ' + what + ' in index.html');
  html = html.replace(re, to);
};
swap(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\n<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\n<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=Press\+Start\+2P[^"]*" rel="stylesheet">/,
  `<style>@font-face{font-family:'Press Start 2P';src:url(${font}) format('woff2');font-display:block}</style>`, 'the Google Fonts links');
swap(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/phaser@[^"]+"><\/script>/, '<script src="phaser.min.js"></script>', 'the Phaser CDN script');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.copyFileSync(path.join(root, 'node_modules/phaser/dist/phaser.min.js'), path.join(out, 'phaser.min.js'));
fs.copyFileSync(path.join(root, 'node_modules/@fontsource/press-start-2p/files', font), path.join(out, font));
console.log('www/ built: index.html, phaser.min.js, ' + font);
