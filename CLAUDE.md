# CLAUDE.md

Guidance for Claude Code when working on Neon Horizon. Read this whole file before changing anything; it records decisions that took several rounds of feedback to reach.

## What this is

Neon Horizon is a casual 80s synthwave / outrun driving game. You drive toward a city skyline with a sun or moon behind it, dodge cones, barriers and traffic by switching between three lanes, and collect cassette tapes for a score multiplier. It is meant to be played for a minute or two while waiting around, so it is deliberately easy and has **no game over**: a hit only slows you down and resets your combo.

- Portrait, phone-first (540x960 logical world, rendered at 270x480 and scaled up with nearest-neighbour).
- Browser first; the plan is to wrap it as an Android APK with Capacitor later (see Roadmap).
- Built with **Phaser 4.2.1** (loaded from the jsDelivr CDN), in one self-contained `index.html` (~1180 lines). No build step, no image or audio files: all art is drawn with the canvas API at boot and all music is synthesized with the Web Audio API.
- A copy is also hosted as a private claude.ai artifact (https://claude.ai/artifact/XqJniJCQqtCPSyJ9zrt84T). This folder is now the source of truth.

## Git

- Local git repo on `main`, started 2026-12-18. **No remote, by Ryan's choice**: do not create a GitHub repo or push until he asks.
- Commits are Ryan's, with no Claude attribution of any kind. `.claude/settings.json` sets `attribution` to empty strings so Claude Code adds no trailer or PR footer, and `.githooks/commit-msg` is the backstop: it strips `Co-Authored-By: Claude ...` and "Generated with Claude Code" lines and refuses a commit whose author or committer is Claude or Anthropic. Human co-authors are untouched.
- The hook only runs once `git config core.hooksPath .githooks` is set, which is per clone. It is set in this checkout; set it again after any fresh clone.

## Owner preferences (Ryan)

- No emojis and no Unicode arrow characters in any deliverable (code, docs, UI text). He checks with a regex.
- Verify facts and prices from real sources; flag estimates clearly. No placeholder content.
- Prefers detailed, code-traced explanations over high-level summaries.
- Do not spawn subagents for research or fact-checking; do the work directly, step by step.
- He gives visual feedback from screenshots. Look at your own output (playtest screenshots) before reporting back.

## Running

```bash
python3 -m http.server 8000      # from the project root
# open http://localhost:8000 (use the browser's phone emulation for the real portrait feel)
```

Opening `index.html` directly from disk also works (it is a classic script, not ES modules), but the Google Font may not load under `file://`.

Playtest (headless Chromium, same pattern as bashfu):

```bash
cd tests && npm install && npx playwright install chromium   # first time only
node playtest.cjs        # or: CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node playtest.cjs
```

It serves the folder on a random local port, routes the Phaser CDN request to `tests/node_modules/phaser` (works offline), screenshots the title, both drift directions, all levels, and a cone hit and tape pickup caught mid-animation (`6-hit`, `7-pickup`), and a frozen lineup of every hazard type at several depths (`8-hazards`) into `tests/shots/`, writes every car frame to `tests/shots/car-sprites.png` and the four palm shapes plus the mountain ranges of every level to `tests/shots/scenery.png`, and exits 1 on any page error. **Always run it and look at the screenshots after visual changes.** In headless mode Press Start 2P may fall back to monospace; that is expected.

Debug handle: `window.__game` is the Phaser game; the scene is `window.__game.scene.keys.drive` (e.g. `.setLevel(2, true)`, `.addObj('t_yellowC', 220, 4, 'hazard', 0.98)`, `.steer(-1)`).

## Code map (index.html)

Line numbers are approximate; search for the section banners.

| Lines | Section | What it holds |
|---|---|---|
| 24-64 | constants | `W,H` 540x960 world; `HY` 340 horizon y; `D` = H-HY; `RW` 330 road half-width at the bottom edge; `ZFAR` 30 spawn depth; `CAR_Y` 860 player bottom; `ZCAR`/`SCAR` player depth/scale; `LANES` [-220, 0, 220]; `LEVEL_LEN` 520 units (about 70 s); `LEVELS` (4 themes) |
| 65-70 | `store` | try/catch localStorage wrapper. Keys: `nh_best`, `nh_muted`, `nh_crt` |
| 71-222 | `Music` | Web Audio synth + sequencer + SFX + beat clock (below) |
| 223-290 | art helpers | `rng(seed)`, `rr()` rounded rect, `tex()` (creates a canvas texture, draws it, runs `pixelize`, sets NEAREST; with `outline` set it also makes the hazard outline textures), `solidMask`/`outlineTex` (see Hazard outlines), `BAYER`, `pixelize()` |
| 291-303 | colour helpers | `shade(hex, f)` darkens (f<1) or lightens (f>1); `mix(a, b, t)`, `rgba(col, a)`; `rgb()` parses `#rrggbb` or the `rgb(...)` strings these return |
| 304-466 | cars | low-poly 3D car models pre-rendered to sprites (below) |
| 467-547 | palms | `PALMS` (four shapes), `drawPalm`, `drawFrond`, and the small `poly`/`line`/`bez` canvas helpers they use (see Scenery) |
| 548-763 | `makeArt(scene)` | every texture: per-level sky, orb, mountains, city, palms, bush, reflection, lamp, pool, glow; then car frames, puff, streak, logo, scanlines, vignette, flame, cone, barrier, tape |
| 764-1154 | `class Drive` | the only Phaser scene (below) |
| 1155-end | boot | waits for the font (max 2.5 s), creates `Phaser.Game` (270x480, `pixelArt`, `roundPixels`, FIT + CENTER_BOTH), hooks `claude.hot` snapshot (artifact hot reload; harmless elsewhere) |

### Projection (pseudo-3D road)

Everything on the ground uses one mapping. Depth `z` = 1 is the bottom edge of the screen; scale `s = 1 / z`; screen `y = HY + D * s`; screen `x = CX + X * s` where `X` is the lateral world offset at z = 1. Objects spawn at `ZFAR` and move toward the camera by `speed * dt`. Depth sort is `setDepth(1000 - z * 10)`, so things that pass the player draw over it. `drawRoad()` redraws the ground, perspective grid, road trapezoid, sun-reflection triangle, neon edges and lane dashes into one Graphics object every frame.

The world is 540x960 but the canvas is 270x480: `create()` sets `cameras.main.setZoom(0.5).centerOn(W/2, H/2)`. **Pointer input therefore uses `p.worldX / p.worldY`, not `p.x / p.y`.** Text positions are snapped to even world pixels in `txt()` so the 8 px font stays crisp.

### 16-bit look (`pixelize`)

Every texture is drawn smooth at world size, then `pixelize()` shrinks it 2x, applies 4x4 Bayer ordered dither, snaps each channel to 16 levels (step 17), dithers alpha to fully on or off, and scales back up with no smoothing. That is where the dithered gradients and pixel glows come from. Soft effects (glow, pools, vignette) become dither patterns; that is intended. Fine 1 px lines vanish after pixelize, so neon lines need to be 2.5 px or wider.

### Hazard outlines

Cones, barriers, tapes and traffic carry a one-canvas-pixel dark outline (`OUTLINE`, `#05000c`). It cannot be baked into the texture: hazards spawn at about 1/30 scale, so a baked outline would be gone long before the hazard gets close. Instead `tex(..., true)` makes two extra textures per key. `key_s` is a solid silhouette in the outline colour and `key_b` is the body without its glow halo or ground shadow. `solidMask` builds both from the smooth alpha before `pixelize`, keeping pixels at 240 or more (pixelize always leaves those opaque) and filling holes so the tape's see-through window becomes solid. `addObj` gives each object five companion images in `o.ol`: four silhouettes offset 2 world px left, right, up and down, then the body on top, so the glow halo sits under the outline and the body over it. `dress()` (called at the end of `place()`) copies the sprite's position, scale, angle, alpha, depth and texture key to them every frame, and they are destroyed with the sprite through its DESTROY event. Tween `o.spr` as before and the outline follows.

Font: Press Start 2P (Google Fonts), sizes in multiples of 16 world px (8 canvas px). HUD text uses a 4 px stroke plus a hard 4,4 drop shadow, no blur.

### Cars: 3D models pre-rendered to sprites

This replaced two failed 2D approaches (see Decision history). Each car is a lofted low-poly mesh built in code, rendered from the game camera with a painter's algorithm, then pixelized.

- `carStations(p)`: 8 cross-sections ("stations") from rear bumper (z 0) to nose (z `len`). Each has sill, hip, shoulder and roof points. Cabin params: `rs` rear-window base, `rt` roof rear, `ft` roof front, `fb` windshield base, `roof` height, `deck` height, `nose` height, `cb`/`ct` cabin width factors at bottom/top.
- `ring(st)`: 8-point cross-section: sill, hip, shoulder, roof-left, roof-right, shoulder, hip, sill. Sill height `yb` = 19.
- `buildCar(p)`: quads between rings with materials (`body`, `lower`, `glass`, `louver`), longitudinal neon edges (`edges: [[i, j, colour]]`, shoulder/sill/roof rails), tail and nose caps, rear decals (light panel, lights by style `seg|grille|round|bar`, slats, plate, exhaust pipes), side intake slats, optional wing, and 12-sided prism wheels with coloured rim and hub decals. Rear decals carry `rear: layer` so they stack on the tail in creation order; wheel outer faces carry `wheelFace` so they always draw over the body side.
- `renderCar(c, w, h, spec, model, yaw, camX)`: camera `f` 720, `D0` 720, height 150; pivot at mid-length. Rotates by `yaw` (positive = nose left), culls back faces against the camera, flat-shades with `LIGHT` (above and behind), sorts far to near, fills, clips louver slats, strokes neon edges. `camX` moves the camera sideways (positive = camera to the car's right, which shows its right flank).
- Specs: `CAR_BASE`, `PLAYER` (blue-violet, segmented lights, louvers), `TRAFFIC` = `rosso`, `yellow` (wing), `teal` (hatch), `pearl`, `night` (wing, louvers). Change shapes by editing these numbers.
- `YAW = [-0.3, -0.15, 0, 0.15, 0.3]` (about 17 and 9 degrees). `VIEW = { L: 90, C: 0, R: -90 }`.
- Texture keys: player `pc{0..4}{L|C|R}` (index 0 = nose hard left, 2 = straight; L/C/R = which lane-view); traffic `t_{name}{L|C|R}` (traffic renders with `camX * 1.3`).
- In the scene: `this.yawI` picks the yaw index (set by the drift timers in `steer()`); `update()` picks the view from `carX` (< -60 L, > 60 R) and swaps the texture only when the key changes. Traffic objects store `o.car` = name; `place()` switches them to an angled view when `z < 6` in a side lane (the OutRun effect).
- Player sprite scale is 1 (the model is already 176 wide in world px). `renderCar` returns where the exhaust pipes land in each frame; `makeArt` stores them in `PIPES[key]` and `update()` puts the flames there, so they follow the rear of the car as it yaws. The flame texture is three solid nested teardrops drawn over the car (a soft gradient dithered into brown smudges).

### Scenery art (mountains, palms, reflection)

- **Mountains** (`mtn` + level): three ranges, far to near. Each ridgeline is midpoint displacement over 64 segments (5 random starting heights, jitter shrinking by `rough` each pass), raised to the power 1.5 so summits are sharp and valleys flat, and scaled by an envelope that keeps the middle low (behind the city and sun) and the edges tall. Colours follow atmospheric perspective: far = `mix(mtn, horizon sky colour, 0.18)`, then `mtn` darkened to 0.72 and 0.4. Every main peak (highest within 3 segments either side) gets a lit face on the side toward the screen centre, a polygon from the summit down the ridge to the valley floor and back up a jagged spur; a haze band of `glow` sits along each base and a 2.5 px `mtnEdge` rim along each ridge. The old version alternated high and low points and read as pyramids.
- **Palms** (`palmA`..`palmD` + level, 320x340): built by `drawPalm` from the numbers in `PALMS`, drawn for the left side of the road and flipped for the right, so the sunlit side of the trunk always faces the road. Trunk: a quadratic curve leaning by `lean` (positive = toward the road) with `bend` setting how high the lean starts, tapered, flared foot, bark rings every two samples. Fronds (`drawFrond`): the midrib arches out and sags by `droop`, and the leaflets hang below it as a ragged fringe swept toward the tip, which is how a pinnate frond looks from the side; the midrib is the top edge and carries the rim. Upright fronds sit at the back of the crown, darker. D is a tall thin street palm with a skirt of dead fronds. The earlier palm was stroked arcs from one point and read as a spider or an umbrella.
- **Plant colours** (`LEVELS[n].plant`, used by palms and bushes): `leaf` (3-step ramp), `bark` (2), `key` (warm sun or moonlight) and `rim` (cool sky). Two lights: `key` along the road-facing side of the trunk and the midribs of the side fronds, `rim` along the far side of the trunk and the upright back fronds. Leaf hues are chosen to sit away from that level's grid and kept at moderate saturation so only the lights glow. Plants used to be the level's `rim` colour darkened, the same hue as the grid, and read as more neon tubing (docs/research.md, pass 3).
- **Reflection** (`refl` + level, 120x220, ADD blend at alpha 0.3 + 0.12 x pulse): a narrow column fading out about a third of the way down the road. It was a 200x440 sheet of orange bands at alpha 0.5 to 0.75 that looked like barriers and hid the cones coming out of the distance. Keep it free of horizontal stripes.

### Music (`Music` IIFE)

100 BPM, 16th-note step scheduler (`setInterval` 25 ms, 0.12 s lookahead), 64-step loop (4 bars). Voices: four-on-the-floor `kick`, `snare` on 2 and 4 (heavy reverb send for a gated feel), 8th-note `hat`, octave-jumping `bass` (resonant lowpass saw), detuned saw `pad` per bar, square `arp` through a dotted-8th delay. Reverb is a generated noise impulse into a ConvolverNode. `PROGS` holds one minor progression per level (Am-F-C-G, Dm-Bb-F-C, Em-C-G-D, F#m-D-A-E); `setTrack(n)` switches at the next 4-bar boundary. SFX: `hit`, `tape` (arpeggio blip), `skid`. `start()` must be called from a user gesture (the title tap). `pause()`/`resume()` suspend the AudioContext. `toggle()` mutes via the master gain.

`beat()` returns `[secondsSinceLastKick, accent]` from the kick times the sequencer recorded (accent 1 on the bar downbeat, 0.6 otherwise), or null if audio is not running. `update()` turns it into `this.pulse = exp(-t * 7) * accent` (timer fallback at the same tempo when muted), which drives grid alpha, road edge glow width, horizon glow, light pools, reflection alpha and a 1.2% sun scale bump.

### Scene (`class Drive`)

- `create()`: builds art, camera zoom, background layers (`sky` depth 0, `orb` 1, `mtn` 2, `city` 3, road Graphics `g` 4, reflection `refl` 4.5, light pools 6, horizon `glow` 5), the player car, flames, CRT layers (`scan` tileSprite depth 1800, `vig` 1801), HUD and input. The background never scrolls or parallaxes; this was a direct request.
- States: `title` -> `play` <-> `paused`. Auto-pause on `visibilitychange` (hidden) and window `blur`.
- Input: tap left/right half of the screen (ignored in the top-right HUD zone), arrows or A/D, P/Esc pause, M music, C CRT, Space/Enter start or resume.
- `steer(dir)`: lane tween 320 ms `Back.easeOut` (overshoot = slide), yaw timers `[0 ms: 2, 120: 2, 200: 1, 280: -1, 380: 0] * dir` (turn in, ease, counter-steer fishtail, straighten), tire smoke for 300 ms, skid sound. The sprite is never rotated: rotating pixel art with nearest filtering tore the taillights.
- Spawning: `spawnRow()` every `max(6.2, 10.5 - level * 0.7)` units; 1 or 2 hazards (two-hazard chance rises with level, never all 3 lanes), 50% chance of a tape in the free lane. Hazards: cone, traffic car, barrier. Speed `7 + level * 0.45 + progress * 0.8`, MPH shown = speed * 12.
- Collisions: each object is resolved once when it crosses `ZCAR + 0.08`; lane match is `abs(X - carX) < 140`. `hit()`: 1.5 s invulnerability (blink), speed drops to 40% and recovers, combo reset, shake. `collect()`: combo++, multiplier `1 + floor(combo / 4)` up to 5, +100 x mult. Both call `knock()`, which stops the object closing in (it rides along with the car, held just ahead of it) so its animation is on screen long enough to see; otherwise it would leave the bottom edge about 100 ms after impact. Animate a knocked object through its `lift` (screen px up) and `kx` (world X offset) fields, never `spr.x`/`spr.y`: `place()` runs after the tweens every frame and rewrites those. Hazards fly up, out and spin behind the car; cars only shove aside; tapes pop over the car. `o.gone` (set by the tween's onComplete) removes it. Destroy objects through `o.spr.destroy()` so the outline copies go with them.
- Levels: every `LEVEL_LEN` units `setLevel(n + 1)` fades out, swaps every themed texture (including live scenery via `p.kind + i`), changes the music progression, shows a banner and gives 16 units with no spawns. Levels loop after 4 with slightly higher speed.
- Scenery (`updatePalms`): each side of the road runs its own schedules (`nextPalm`, `nextBush`, both `[left, right]`), so the sides never mirror. Palms come in groves of 1 to 4 (40/32/20/8%) every 1.8 to 5.8 units plus 0.6 per tree, with a 12% chance of an extra 6-unit empty stretch; trees in a grove stagger in depth and distance from the road and each is a random shape (`palmA`..`palmD`) and size. Bushes every 0.5 to 2.1 units. Streetlights and their road light pools stay evenly spaced, a pair every 6 units (`nextLamp`). Items are `{ spr, X, z, side, base, kind, flat }`; `kind` + level index is the texture key.
- Shooting stars on levels with `stars >= 0.4` every 3.5 to 8.5 s.

## Levels

| # | Name | Sky body | Grid / edge | Plants (leaf / key / rim) | Notes |
|---|---|---|---|---|---|
| 1 | SUNSET STRIP | striped sun | pink / pink | teal-green / orange / cyan | dash cyan |
| 2 | NEON DUSK | striped sun | cyan / cyan | magenta / gold / cyan | dash pink |
| 3 | MIDNIGHT RUN | moon (scale 0.62, y HY-125) | cyan / cyan | indigo / moonlight / pink | full stars |
| 4 | ULTRAVIOLET | striped magenta sun | violet / pink | green / pale pink / cyan | |

All per-level colours live in `LEVELS`. Plants use `plant`; lamps still derive from `rim` via `shade()`; mountains use `mtn`, `mtnEdge` and the sky.

## Decision history (do not undo without asking)

1. Started at 540x960 smooth vector-ish art, landscape-free portrait. Ryan sent a reference (docs/references/scene-reference-outrun-sunset.png): higher camera so more road shows, bigger centred car, **fixed background**, roadside scenery moving on both sides. Done.
2. First car art (2D canvas wedge) was "too boxy". Second (curvy 2D rear view with a flat side panel glued on) "side view doesn't look right" (docs/references/bug-old-side-view.png). Researched 16-bit racers: OutRun used 9 angled sprites per road slope and mirrored them; the side of the car shows as a strip when it yaws, and the whole car must rotate as one. Switched to 3D models pre-rendered per angle. Ryan: "car looks much better".
3. Asked for 16-bit: added the 270x480 render, `pixelize` pass and pixel font.
4. Asked for drift animation showing the side of the car: yaw frames + overshoot + fishtail + smoke + flames. No sprite rotation.
5. Palms were invisible against the dark ground: now lit trunks/fronds in each level's neon tone with thick rims.
6. Synthwave research pass (docs/research.md): beat-synced neon, wet-road sun reflection, neon streetlights with light pools, chrome title logo, shooting stars, CRT scanlines + vignette (toggle). HUD sits above the CRT layer because scanlines made the 8 px font unreadable.
7. Second research pass, 2026-12-18 (docs/research.md, "Pass 2"). Ryan: the sun reflection made it hard to see what was coming, the mountains looked like pyramids, the palms still looked weird and needed variety and random spacing. Reflection cut to a faint narrow column; mountains rebuilt as fractal ranges with lit faces; four palm shapes with real fronds, placed in uneven groves per side. The rest of that pass is a list of proposals, not yet applied.
8. Colour research pass, 2026-12-18 (docs/research.md, "Pass 3"). Ryan: the palms were still the same colour and looked out of place. They were the grid's hue at full saturation. Plants now have their own per-level palette with a warm key and cool rim light; leaf hues sit away from the grid.
9. Hazard outlines, 2026-12-18 (pass 2, proposal 1). Ryan asked for them after the colour pass. Drawn at runtime, not baked, so they stay one canvas pixel at any distance; the most visible gain is on far cones and cars inside the reflection column and on traffic passing magenta bushes in level 2.

## Known limits and rough edges

- Not yet tested on a real phone (touch feel, audio latency, performance on low-end Android). Ryan has a Pixel on GrapheneOS.
- Cars are visibly faceted (flat-shaded low-poly). Sleeker shapes = more stations or tuning the spec numbers.
- Light pools are subtle after dithering.
- The Press Start 2P font comes from Google Fonts; offline or in the APK it falls back to monospace until bundled.
- Everything lives in one file. Fine for now; split it when moving to Vite.
- Best score only, stored per browser.
- Pause freezes tweens (`tweens.pauseAll()` sets a flag) and audio only. `this.time` and camera effects keep running, so pausing during the level fade lets the new level load behind the PAUSED overlay. Harmless today; worth fixing when the scene is split up for Vite.

## Roadmap (agreed or proposed, in rough order)

1. **Real-device test** in Chrome on the Pixel (remote debugging), then tune touch zones and difficulty.
2. **Move to Vite + Capacitor** for the APK: split `index.html` into modules (constants, music, art, cars, scene), `npm install phaser@4` instead of the CDN, bundle the font file locally, `npx cap add android`, build in Android Studio. Phaser's official Capacitor tutorial covers touch controls, resizing and safe areas. Keep the 270x480 + FIT approach.
3. **Proposed visuals** from the research: scrolling sun stripes ("scan the sun"); obstacles timed to the beat but kept rare (Neon Drive style, but casual).
4. **Optional real art**: PixelLab or Retro Diffusion sprites can replace any texture by key without touching game logic (player needs 15 frames `pc0C..pc4R`, traffic 3 views each). A replaced hazard also needs its `_s` and `_b` outline textures, which `solidMask` and `outlineTex` can build from the new image's alpha.
5. Nice to have: settings screen (music volume, CRT, reduce motion), more obstacle types, day-of-week theme rotation.
