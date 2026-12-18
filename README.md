# Neon Horizon

A chill 80s synthwave driving game for the browser (and later Android). Drive toward a neon city at sunset or under the moon, change lanes to dodge cones, barriers and traffic, and grab cassette tapes for combos. No game over, no pressure: something to play for a minute while you wait.

## Play

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Controls: tap the left or right half of the screen, or use the arrow keys / A and D. P or Esc pauses, M toggles music, C toggles the CRT filter.

## Features

- Pseudo-3D road with a perspective grid, fixed skyline, striped sun or moon, and palms, scrub and neon streetlights streaming past
- 16-bit look: rendered at 270x480 with dithered, limited-palette art and a pixel font
- Cars pre-rendered from low-poly 3D models, with drift frames that show the side of the car
- Live-synthesized synthwave soundtrack (Web Audio), one chord progression per level, with neon that pulses on the beat
- Four levels: Sunset Strip, Neon Dusk, Midnight Run, Ultraviolet
- Optional CRT scanlines and vignette; auto-pause when the tab or app loses focus

## Tech

Phaser 4.2.1 from the jsDelivr CDN, one self-contained `index.html`, no image or audio files. See `CLAUDE.md` for the architecture and `docs/research.md` for the style research behind it.

## Tests

```bash
cd tests && npm install && npx playwright install chromium
node playtest.cjs
```
