# CLAUDE.md

Guidance for Claude Code when working on Neon Horizon. Read this whole file before changing anything; it records decisions that took several rounds of feedback to reach.

## What this is

Neon Horizon is a casual 80s synthwave / outrun driving game. You drive toward a city skyline with a sun or moon behind it, dodge cones, barriers and traffic by switching between three lanes, and collect cassette tapes for a score multiplier. It is meant to be played for a minute or two while waiting around, so it is deliberately easy and has **no game over**: a hit only slows you down and resets your combo.

- Portrait, phone-first (540x960 logical world, rendered at 270x480 and scaled up with nearest-neighbour).
- Browser first; the plan is to wrap it as an Android APK with Capacitor later (see Roadmap).
- Built with **Phaser 4.2.1** (loaded from the jsDelivr CDN), in one self-contained `index.html` (~1520 lines). No build step, no image or audio files: all art is drawn with the canvas API at boot and all music is synthesized with the Web Audio API.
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
python3 serve.py                 # from the project root; prints the address to open on the phone
# open http://localhost:8000 (use the browser's phone emulation for the real portrait feel)
```

`serve.py` is `python3 -m http.server` plus `Cache-Control: no-store` on every response. Plain http.server sends no cache headers, so Firefox on Ryan's phone kept running an old `index.html` after it changed (a new address such as `?debug` got the new one). Use it for anything tested on the phone.

Opening `index.html` directly from disk also works (it is a classic script, not ES modules), but the Google Font may not load under `file://`.

Playtest (headless Chromium, same pattern as bashfu):

```bash
cd tests && npm install && npx playwright install chromium   # first time only
node playtest.cjs        # or: CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node playtest.cjs
```

It serves the folder on a random local port, routes the Phaser CDN request to `tests/node_modules/phaser` (works offline), screenshots the title, both drift directions, all levels, and a cone hit and tape pickup caught mid-animation (`6-hit`, `7-pickup`), a frozen lineup of every hazard type at several depths, one car mid lane change (`8-hazards`), and a roadworks closure pulled up close (`9-roadworks`) into `tests/shots/`, writes every car frame to `tests/shots/car-sprites.png` and the four palm shapes plus the mountain ranges of every level to `tests/shots/scenery.png`, and exits 1 on any page error. **Always run it and look at the screenshots after visual changes.** In headless mode Press Start 2P may fall back to monospace; that is expected.

Music check (same setup):

```bash
cd tests && node music.cjs       # node music.cjs 3: every combo layer on; node music.cjs 0 5,9-11: only those songs
```

It renders each song offline in headless Chromium (intro to the end of the final chorus) and writes `tests/shots/song-N.wav` (22.05 kHz stereo, about 7 MB each) and `tests/shots/songs.png`, a spectrogram of every song rendered, with the sections marked. It reads the song list from the page (`__music.songs`). It prints each section's loudness and its energy in five bands (30-120 Hz, 120-500, 500-2k, 2k-6k, 6k-11k), and exits 1 on silence, clipping or a page error. It cannot tell whether a song sounds good. **After changing the music, render it and listen to the WAVs.** For Ryan's phone, `afconvert -f m4af -d aac -q 127 song-N.wav out.m4a` (built into macOS) makes a file of about 0.5 MB; `tests/shots/listen/` holds the last set.

Firefox check (no extra setup; uses the Firefox in /Applications):

```bash
cd tests && node firefox.cjs
```

Ryan's phone browser is Firefox-based, and Gecko's Web Audio refuses some calls Chromium accepts, so the Chromium checks above can pass while the phone has no music. This runs the game in headless Firefox with a throwaway profile, driven over WebDriver BiDi (built into Firefox; Node 22 or later for its built-in WebSocket). It starts a run, checks the sequencer keeps stepping, fires every sound effect, maxes the combo layers, changes song, then renders every song offline with every layer on, and exits 1 on any audio or page error. About 20 s. `NH_HTML=path` tests another copy of the page. **Run it after any change to the Music code.**

Debug handle: `window.__game` is the Phaser game; the scene is `window.__game.scene.keys.drive` (e.g. `.setLevel(2, true)`, `.addObj('cone', 220, 4, 'hazard', 1.2)`, `.addCar('yellow', 2, 20, 0.6)`, `.steer(-1)`).

## Code map (index.html)

Line numbers are approximate; search for the section banners.

| Lines | Section | What it holds |
|---|---|---|
| 24-70 | constants | `W,H` 540x960 world; `HY` 340 horizon y; `D` = H-HY; `RW` 330 road half-width at the bottom edge; `ZFAR` 30 spawn depth; `CAR_Y` 860 player bottom; `ZCAR`/`SCAR` player depth/scale; `LANES` [-220, 0, 220]; `TRAFFIC_C`, `GAP`, `WALL`, `LCZ` (traffic, see Scene); `LEVEL_LEN` 520 units (about 70 s); `LEVELS` (4 themes) |
| 71-76 | `store` | try/catch localStorage wrapper. Keys: `nh_best`, `nh_muted`, `nh_crt` |
| 77-625 | `Music` | the song checker `makeSong`, `DRUMS`, 14 `SONGS`, arrangement, synth voices, sequencer, per-theme song bags (`pick`), SFX, beat clock, offline render (below); `window.__music` is the test handle |
| 627-694 | art helpers | `rng(seed)`, `rr()` rounded rect, `tex()` (creates a canvas texture, draws it, runs `pixelize`, sets NEAREST; with `outline` set it also makes the hazard outline textures), `solidMask`/`outlineTex` (see Hazard outlines), `BAYER`, `pixelize()` |
| 695-707 | colour helpers | `shade(hex, f)` darkens (f<1) or lightens (f>1); `mix(a, b, t)`, `rgba(col, a)`; `rgb()` parses `#rrggbb` or the `rgb(...)` strings these return |
| 708-873 | cars | low-poly 3D car models pre-rendered to sprites (below) |
| 874-955 | palms | `PALMS` (four shapes), `drawPalm`, `drawFrond`, and the small `poly`/`line`/`bez` canvas helpers they use (see Scenery) |
| 956-974 | `drawBoard` | the roadworks arrow board on its trailer: a dot-matrix arrow, lit or dark |
| 975-1193 | `makeArt(scene)` | every texture: per-level sky, orb, mountains, city, palms, bush, reflection, lamp, pool, glow; then car frames, puff, streak, logo, scanlines, vignette, flame, cone, barrier, arrow boards (`arrowR`, `arrowL`, and `arrowRo`/`arrowLo` dark), tape |
| 1194-1705 | `class Drive` | the only Phaser scene (below) |
| 1706-end | boot | waits for the font (max 2.5 s), creates `Phaser.Game` (270x480, `pixelArt`, `roundPixels`, FIT + CENTER_BOTH), hooks `claude.hot` snapshot (artifact hot reload; harmless elsewhere) |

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
- `renderCar` returns `{ pipes, lamps }`: where the exhaust pipes and the outer tail lights land, relative to the sprite's bottom centre. `makeArt` keeps the player's pipes in `PIPES[key]` and each traffic frame's lamps in `LAMPS[key]`.
- Player sprite scale is 1 (the model is already 176 wide in world px). `renderCar` returns where the exhaust pipes land in each frame; `makeArt` stores them in `PIPES[key]` and `update()` puts the flames there, so they follow the rear of the car as it yaws. The flame texture is three solid nested teardrops drawn over the car (a soft gradient dithered into brown smudges).

### Scenery art (mountains, palms, reflection)

- **Mountains** (`mtn` + level): three ranges, far to near. Each ridgeline is midpoint displacement over 64 segments (5 random starting heights, jitter shrinking by `rough` each pass), raised to the power 1.5 so summits are sharp and valleys flat, and scaled by an envelope that keeps the middle low (behind the city and sun) and the edges tall. Colours follow atmospheric perspective: far = `mix(mtn, horizon sky colour, 0.18)`, then `mtn` darkened to 0.72 and 0.4. Every main peak (highest within 3 segments either side) gets a lit face on the side toward the screen centre, a polygon from the summit down the ridge to the valley floor and back up a jagged spur; a haze band of `glow` sits along each base and a 2.5 px `mtnEdge` rim along each ridge. The old version alternated high and low points and read as pyramids.
- **Palms** (`palmA`..`palmD` + level, 320x340): built by `drawPalm` from the numbers in `PALMS`, drawn for the left side of the road and flipped for the right, so the sunlit side of the trunk always faces the road. Trunk: a quadratic curve leaning by `lean` (positive = toward the road) with `bend` setting how high the lean starts, tapered, flared foot, bark rings every two samples. Fronds (`drawFrond`): the midrib arches out and sags by `droop`, and the leaflets hang below it as a ragged fringe swept toward the tip, which is how a pinnate frond looks from the side; the midrib is the top edge and carries the rim. Upright fronds sit at the back of the crown, darker. D is a tall thin street palm with a skirt of dead fronds. The earlier palm was stroked arcs from one point and read as a spider or an umbrella.
- **Plant colours** (`LEVELS[n].plant`, used by palms and bushes): `leaf` (3-step ramp), `bark` (2), `key` (warm sun or moonlight) and `rim` (cool sky). Two lights: `key` along the road-facing side of the trunk and the midribs of the side fronds, `rim` along the far side of the trunk and the upright back fronds. Leaf hues are chosen to sit away from that level's grid and kept at moderate saturation so only the lights glow. Plants used to be the level's `rim` colour darkened, the same hue as the grid, and read as more neon tubing (docs/research.md, pass 3).
- **Reflection** (`refl` + level, 120x220, ADD blend at alpha 0.3 + 0.12 x pulse): a narrow column fading out about a third of the way down the road. It was a 200x440 sheet of orange bands at alpha 0.5 to 0.75 that looked like barriers and hid the cones coming out of the distance. Keep it free of horizontal stripes.

### Music (`Music` IIFE)

A small synth band in Web Audio with fourteen songs, no audio files. Each level theme has a pool of three or four songs and deals one per level. Read docs/research.md passes 5 to 7 for why it is built this way.

- **Songs** (`SONGS`) are written as text. Chords are names like `'F#m'` or `'Bbmaj7'`; `chord()` parses them, and `QUAL` holds the qualities ('', m, 7, m7, maj7, sus4). Tunes are strings like `'A4:4 C5:2 -:2 | ...'`; `tune()` reads each as pitch:length in 16ths, with `-` for a rest and `|` for a bar line. Every bar must add up to 16. `makeSong()` checks every song as the page loads (bar lengths, 4 verse and 8 chorus chords, a 4-bar hook and 8-bar melody, 16-step figures, known chords and drum feels) and throws, so a mistake stops the page and every test instead of playing out of time.
- **Song fields.** Each song has a `name`, the `level` theme whose pool it belongs to (0 to 3), optional `drums` (a `DRUMS` feel), `bpm`, a 4-chord `verse` and an 8-chord `chorus`, and a `bass` figure (semitones above the chord root per 16th, null for a rest). An optional `drive` figure replaces it in the choruses: a rolling 16th line. It also has an `arp` (indexes into the chord tones over two octaves), a `lead` patch (`wave`, `cut`, `q`, optional `brass`, `dist` for the distorted lead, `vol` to trim a patch that reads louder than the rest), a 4-bar `hook` played by `hookVoice` (`bell`, `stab` or `pluck`) over the verse, and an 8-bar chorus `melody`.
- **The songs.** Chords are in `SONGS`; the level pools are in the Levels table.

  | # | Song | Level | BPM | Key | Drums | Lead / hook | Character |
  |---|---|---|---|---|---|---|---|
  | 1 | SUNSET STRIP | 1 | 124 | A minor | four | saw / bell | bright outrun |
  | 2 | NEON DUSK | 2 | 118 | D minor | four | square / bell | dreamwave, 3-3-2 bass, no drive |
  | 3 | MIDNIGHT RUN | 3 | 128 | E minor | four | resonant saw / stab | dark, gallop bass |
  | 4 | ULTRAVIOLET | 4 | 126 | F# minor | four | saw brass / bell | euphoric synth-pop |
  | 5 | PALM DRIVE | 1 | 122 | D major | four | saw / bell | sunny, I V vi IV |
  | 6 | COASTLINE | 1 | 120 | C major | four | square / pluck | city pop, falling Fmaj7 Em7 Dm7 C, funky bass, no drive |
  | 7 | AFTERGLOW | 2 | 116 | Eb major | four | triangle / bell | soft dreamwave, major sevenths, no drive |
  | 8 | MIRAGE | 2 | 120 | E dorian | break | square / pluck | the Em7 to A vamp, no drive |
  | 9 | BLACKOUT | 3 | 132 | C minor | four | distorted saw / stab | darksynth: phrygian Db, harmonic-minor G7, gallop bass |
  | 10 | DEADLOCK | 3 | 140 | F minor | half | distorted saw / stab | heavy half-time over a nonstop 16th bass |
  | 11 | PHANTOM | 3 | 124 | G minor | break | square / bell | cold, looping arp, D7 that never resolves in the chorus |
  | 12 | LASER LOVE | 4 | 128 | E major | four | square brass / pluck | bright synth-pop, vi IV I V |
  | 13 | HYPERDRIVE | 4 | 134 | B minor | break | saw / stab | fast electro |
  | 14 | VENDETTA | 4 | 130 | C# minor | four | resonant square / bell | darkwave, 3-against-4 arp |

  The dark ones are 3, 9, 10, 11 and 14, so the midnight pool is all dark.
- **Drum feels** (`DRUMS`, the 16ths that get a kick or snare). `four`: four on the floor. `half`: kick on 1 and the "and" of 3, snare on 3. `break`: an electro kick on 1, the "and" of 2 and the "and" of 3, snare on 2 and 4. The sidechain follows the kicks, and the visuals pulse on every kick as well as every beat.
- **Form** (`FORM`, `SECTIONS`, 32 bars, 63 to 68 s by tempo, so a whole song fits in one level), then back to the verse (`LOOP`):
  - Intro, 4 bars. Pads and arp under the `sweep` lowpass, opening from 350 Hz. Kick and a dark bass from bar 3, then a riser and snare build in bar 4.
  - Verse, 8 bars. The band plus the hook.
  - Chorus, 8 bars. The lead melody, 16th hats with open hats on the off-beats, and claps.
  - Breakdown, 4 bars. A downbeat kick, crash and held root, then no drums. The first four bars of the melody play soft over the first four chorus chords. `sweep` closes to 1.2 kHz and reopens under a two-bar riser and snare roll.
  - Final chorus, 8 bars, with the lead doubled an octave up.
  - Every section after the intro starts with a crash (the intro gets one too when it follows another song). A pickup snare ends each 4-bar phrase inside a verse or chorus, and their last beat is a fill: a snare run out of the verse, a tom run out of a chorus.
- **Signal path.** Synths go into `duck`, the sidechain: every kick dips it to 0.3, and it recovers with a 90 ms time constant. From `duck` they pass through `sweep` into `music`. The lead and drums go straight to `music`. `music` runs through `muffle` (the hit effect) into `master` (volume and mute) and a gentle compressor. Pads also pass through `chorus` first: a 200 Hz highpass, then two 7.5 ms delays swept in opposite directions by a 0.55 Hz LFO, one per stereo side.
- **Effects.** `out(node, bus, dry, hall, gate, echo)` wires a voice. `rev` is a 2.4 s noise-impulse hall, highpassed at 300 Hz. `gate` is the gated room on snare, claps and toms: the impulse is dense and nearly flat for 240 ms, then cut. `dly` is a ping-pong dotted-eighth echo with darkened repeats, retimed when the song changes.
- **Voices.** Drums: `kick` (a falling sine plus a click), `snare`, `clap`, `hat`, `tom`, `crash`, `riser`. Synths: `bass` (saw plus square with a resonant filter envelope), `pad` (two detuned saws per chord tone, voiced A3 to G#4, no root doubling because the bass has it), `arp` (square pluck), `bell` (two-operator FM at ratio 3.5), `stab`, `pluck` (two saws with a filter that snaps shut), and `lead` (two detuned oscillators, vibrato that fades in, a glide between legato notes; `brass` blooms its filter open; `dist` drives a tanh `WaveShaper` and a 3.2 kHz cabinet lowpass, and a distorted lead doubles an octave down in the final chorus instead of up).
- **Sequencer.** `play(t)` plays one 16th at time `t`, and `advance()` moves the position (`sec`, `bar`, `s16`). `tick()` runs on a 25 ms `setInterval` with 0.12 s lookahead, using each song's own step length.
- **Song changes.** `pick(theme)` deals the next song from that theme's shuffle bag: each song plays once before the pool reshuffles, and never twice in a row across a reshuffle. `setTrack(n)` sets `want`. The song changes at the next bar line: the half bar before it becomes a snare roll, and the new song starts at its intro with a crash.
- **Combo layers.** `setIntensity(n)` takes 0 to 3. The scene passes multiplier minus 1, and 0 on a hit or a new run. At 1 the verse gets 16th hats; at 2 the arpeggio is doubled an octave up; at 3 the lead is doubled in the first chorus too and a high bell plays over the verse hook.
- **SFX.** `hit` also muffles the band to 450 Hz for about half a second. `tape` blips the chord the band is playing, so it is always in key. `skid` is the tyre sound.
- **API.** `start()` builds the graph and starts the sequencer (from the title tap). `pause()`/`resume()` suspend the AudioContext. `toggle()` mutes via the master gain. `bpm` is the current song's tempo. `title` is the name of the song about to play. `info` is the `?debug` line (it ends with the playing song's name). `songs` lists name, level and BPM for the tests.
- **Phones.** A tap on a touch screen arrives as touchstart, then touchend, and browsers only accept the touchend (or pointerup, click, keydown) as a gesture that may start audio. The title tap starts the game on the press, so on a phone the context can come up suspended. The scene calls `unlock()` on every touchend, pointerup, click and keydown; it resumes the context unless the game paused it on purpose (`held`). Errors never stop the band: `tick()` skips a step that throws instead of retrying it forever (which used to leave sound effects playing over silence), `sfx()` catches its own, and `fail()` keeps the last message for `info`. If the timer falls more than 0.25 s behind, the sequencer jumps ahead instead of firing a burst of late notes.
- **Firefox.** Gecko throws a RangeError for any start or stop time past 2^23 s (about 97 days; `IsTimeValid` in its `dom/media/webaudio/WebAudioUtils.h`), where Chromium accepts anything. The pad chorus LFO used to be stopped at `1e9` to mean "never"; on the phone that threw as the last line of `init()`, after the master bus was built, so sound effects played and the sequencer never started. `osc()` now leaves the stop out when `t1` is omitted. Never pass a huge time to mean forever, and run `tests/firefox.cjs` after Music changes.

`beat()` returns `[secondsSinceLastBeat, accent]` from the beat times the sequencer recorded, or null if audio is not running. The accent is 1 for a kick on the bar downbeat, 0.6 for other kicks, and 0.3 for beats with no kick (the intro and breakdown). `update()` turns it into `this.pulse = exp(-t * 7) * accent`, with a timer at `Music.bpm` as the fallback when muted. The pulse drives grid alpha, road edge glow width, horizon glow, light pools, reflection alpha and a 1.2% sun scale bump, so the scene calms down in the breakdown along with the music.

`render(n, intensity)` is for tests only. It renders a song's whole form into an OfflineAudioContext and replaces the live graph, so only call it on a page that is not playing.

When writing or changing a song, keep the melody notes in each bar on (or passing through) that bar's chord. Remember the breakdown plays melody bars 1 to 4 over chorus chords 1 to 4. Then render with `tests/music.cjs` and listen. The mix was balanced from spectrograms and band levels, not by ear.

### Scene (`class Drive`)

- `create()`: builds art, camera zoom, background layers (`sky` depth 0, `orb` 1, `mtn` 2, `city` 3, road Graphics `g` 4, reflection `refl` 4.5, light pools 6, horizon `glow` 5), the player car, flames, CRT layers (`scan` tileSprite depth 1800, `vig` 1801), HUD and input. The background never scrolls or parallaxes; this was a direct request.
- States: `title` -> `play` <-> `paused`. Auto-pause on `visibilitychange` (hidden) and window `blur`.
- Input: swipe sideways (one lane as soon as the finger has moved `SWIPE`, 40 world px, about 30 CSS px on a phone) or tap the left or right half of the screen (steers when the finger lifts, so a swipe that starts on the other half never jerks the car the wrong way first; ignored in the top-right HUD zone). An up or down drag does nothing. Arrows or A/D, P/Esc pause, M music, C CRT, Space/Enter start or resume. The title and pause screens still react on the press.
- `?debug` in the address (e.g. `http://<mac ip>:8000/?debug` on the phone) shows `Music.info` at the bottom left, growing upward from just above the CRT button: audio state (with "(paused)" when the game suspended it), sample rate, steps played, mute, and the last audio error, wrapped to the screen width.
- `steer(dir)`: lane tween 320 ms `Back.easeOut` (overshoot = slide), yaw timers `[0 ms: 2, 120: 2, 200: 1, 280: -1, 380: 0] * dir` (turn in, ease, counter-steer fishtail, straighten), tire smoke for 300 ms, skid sound. The sprite is never rotated: rotating pixel art with nearest filtering tore the taillights.
- Spawning: `spawnRow()` every `max(6.2, 10.5 - level * 0.7)` units; 1 or 2 hazards (two-hazard chance rises with level, never all 3 lanes), 50% chance of a tape in a free lane. Hazards: cone 42%, traffic car 43%, barrier 15%. Each hazard picks its type first, then the first shuffled lane that `fits()` it; picking the lane first let cars crowd out cones. Speed `7 + level * 0.45 + progress * 0.8`, MPH shown = speed * 12.
- Traffic drives. Every object has `o.c`, the share of road speed it closes at: 1 for cones, barriers and tapes, 0.55 to 0.72 for cars (`TRAFFIC_C`; the car is doing 28 to 45% of the player's speed). Before this cars closed at road speed and looked parked. Because `c` is a fixed share, every depth falls linearly with distance driven whatever the player's speed or hit slowdowns, so `fits(li, z, c, self, hazard)` can predict the whole future from two points. It refuses anything that would come within `GAP` (2.5) of something in the same lane or pass through it (a car driving into a cone spawned ahead of it), and for hazards, any lane pick that lets all three lanes reach the player within `WALL` (3 units of distance) of each other. Each car may change lanes once, only while `z > 15` and only into a lane `fits()` accepts; about half of them do. The move is a smoothstep driven by depth over `LCZ` (4) units, so it is predictable too and is over by `z` 11. `addCar(name, li, z, c)` makes one; `o.lc` holds a lane change in progress, and `fits()` treats the car as being in both lanes until it ends. A six-minute fast-forward check found no overlaps, no pass-throughs and no walls, with 2.4 cars on screen on average and at most 6.
- Car motion: `o.dy` is an uneven suspension bob of 1 to 4 world px. `carFx()` draws into each car's own ADD-blended Graphics (`o.fx`, depth just above the car): two red tail light trails, a wide dim glow under a narrow hot core, running from `LAMPS` back toward the camera along the lane over the last 40% of the car's depth, and an amber turn signal blinking on the side it is moving to. `o.fx` and the outline copies are destroyed with the sprite.
- Roadworks (`spawnWorks()`): from 40 units into a level, a row has a 6% chance (plus 1% a level, up to 10%) of being a lane closure instead, and the next closure comes no sooner than 60 units after the last one ends (`worksEnd`). One lane, a side lane three times in four, gets an arrow board trailer pointing to the open side, then 9 to 14 cones 1.6 units apart. The board is `o.works` (the direction) and flashes lit for two 250 ms beats and dark for one, in `place()`. Every piece must pass `fits()` as a hazard, so a closure never runs into a car in its lane and never leaves the other two lanes blocked at the same time; for the same reason only one other hazard can arrive alongside any stretch of it. The six-minute fast-forward check ran 16 closures with no overlaps, no pass-throughs and no walls.
- Collisions: each object is resolved once when it crosses `ZCAR + 0.08`; lane match is `abs(X - carX) < 140`. `hit()`: 1.5 s invulnerability (blink), speed drops to 40% and recovers, combo reset, shake, music layers reset. While the car is blinking, a hit costs nothing but still knocks the object aside, so the car bowls through the rest of a closure's cones instead of passing through them. `collect()`: combo++, multiplier `1 + floor(combo / 4)` up to 5 (passed to `Music.setIntensity`), +100 x mult. Both call `knock()`, which stops the object closing in (it rides along with the car, held just ahead of it) so its animation is on screen long enough to see; otherwise it would leave the bottom edge about 100 ms after impact. Animate a knocked object through its `lift` (screen px up) and `kx` (world X offset) fields, never `spr.x`/`spr.y`: `place()` runs after the tweens every frame and rewrites those. Hazards fly up, out and spin behind the car; cars only shove aside; tapes pop over the car. `o.gone` (set by the tween's onComplete) removes it. Destroy objects through `o.spr.destroy()` so the outline copies go with them.
- Levels: every `LEVEL_LEN` units `setLevel(n + 1)` fades out, swaps every themed texture (including live scenery via `p.kind + i`), deals the next song from the theme's pool (`Music.setTrack(Music.pick(i))`), shows a banner with NOW PLAYING and the song name under it (`trackT`) and gives 16 units with no spawns. Levels loop after 4 with slightly higher speed.
- Scenery (`updatePalms`): each side of the road runs its own schedules (`nextPalm`, `nextBush`, both `[left, right]`), so the sides never mirror. Palms come in groves of 1 to 4 (40/32/20/8%) every 1.8 to 5.8 units plus 0.6 per tree, with a 12% chance of an extra 6-unit empty stretch; trees in a grove stagger in depth and distance from the road and each is a random shape (`palmA`..`palmD`) and size. Bushes every 0.5 to 2.1 units. Streetlights and their road light pools stay evenly spaced, a pair every 6 units (`nextLamp`). Items are `{ spr, X, z, side, base, kind, flat }`; `kind` + level index is the texture key.
- Shooting stars on levels with `stars >= 0.4` every 3.5 to 8.5 s.

## Levels

| # | Name | Sky body | Grid / edge | Plants (leaf / key / rim) | Song pool | Notes |
|---|---|---|---|---|---|---|
| 1 | SUNSET STRIP | striped sun | pink / pink | teal-green / orange / cyan | Sunset Strip, Palm Drive, Coastline | dash cyan |
| 2 | NEON DUSK | striped sun | cyan / cyan | magenta / gold / cyan | Neon Dusk, Afterglow, Mirage | dash pink |
| 3 | MIDNIGHT RUN | moon (scale 0.62, y HY-125) | cyan / cyan | indigo / moonlight / pink | Midnight Run, Blackout, Deadlock, Phantom (all dark) | full stars |
| 4 | ULTRAVIOLET | striped magenta sun | violet / pink | green / pale pink / cyan | Ultraviolet, Laser Love, Hyperdrive, Vendetta | |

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
10. Traffic that drives, 2026-12-18. Ryan: the other cars looked parked on the road. They closed at road speed, exactly like the cones. Cars now cruise slower than the player, change lanes now and then in the distance with a turn signal, bob on their suspension and trail red tail light streaks, the long-exposure look synthwave art uses for motion. Spawning became predictive (`fits()`) so slower cars never drive through a cone or close the last free lane.
11. Roadworks, 2026-12-18 (docs/research.md, pass 4 proposal 1). Ryan picked it from the obstacle research. A lane closed by an arrow board and a line of cones asks for a new decision, committing to a lane for a while, and building it on `fits()` means it can never close the road.
12. Music rebuilt, 2026-12-18 (docs/research.md, "Pass 5"). Ryan: the music was bland. It was one 4-bar loop per level at 100 BPM, with only the chords changing. Now there are four songs, each with its own tempo, key, chords, bass figure, arpeggio, hook and melody, and a form with a breakdown. It has sidechain pumping, gated reverb drums and fills, a level change that waits for the bar line, and combo layers. The mix was tuned from offline renders and spectrograms. Ryan first heard it on his phone on 2026-12-18 ("music is playing fine now") and has not given notes on the mix.
13. Faster songs, 2026-12-18 (docs/research.md, "Pass 6"). Ryan liked the music but wanted it faster to match the game, and sent a reference mix built around Retröxx, whose driving tracks run 125 to 130 BPM (SongBPM). Tempos went from 96-112 to 118-128, and the choruses of songs 1, 3 and 4 got a rolling 16th bass (`drive`). Heard by Ryan with the new songs (item 14).
14. Fourteen songs, 2026-12-18 (docs/research.md, "Pass 7"). Ryan wanted more variety and a few darker songs. Ten new songs, each level theme dealing from its own pool so the mood still matches the scene (the midnight pool is all dark), plus two drum feels (half time, an electro break), a distorted guitar-like lead and a pluck voice. NOW PLAYING appears under the level banner, so a song can be named when giving feedback. Ryan listened on 2026-12-18: "i like them all". Keep the songs as they are unless he asks.

## Known limits and rough edges

- Phone tests, 2026-12-18, on Ryan's Pixel (GrapheneOS) in a Firefox-based browser. First: sound effects played but the music did not, and he asked for swipe steering. Swipes were added and the audio start hardened (see Music, "Phones"). Second, with `?debug`: the readout showed Gecko refusing the chorus LFO's `1e9` stop time (see Music, "Firefox"); fixed and checked in desktop Firefox 162 with `tests/firefox.cjs`. Without `?debug` the phone still ran a cached old page, hence `serve.py`. Third, served by `serve.py`: the music plays on the phone. Swipe feel (`SWIPE`), audio latency and performance on low-end Android have not been reported on yet.
- Cars are visibly faceted (flat-shaded low-poly). Sleeker shapes = more stations or tuning the spec numbers.
- Light pools are subtle after dithering.
- The Press Start 2P font comes from Google Fonts; offline or in the APK it falls back to monospace until bundled.
- Everything lives in one file. Fine for now; split it when moving to Vite.
- Best score only, stored per browser.
- The songs were balanced from offline renders, spectrograms and band levels, not by listening. Ryan has heard all fourteen and likes them, with no notes on the balance so far; level tweaks may still come, especially for a phone speaker, which loses most of the bass and kick.
- The music makes roughly 250 Web Audio nodes a second in a chorus with the 16th drive bass (an estimate from counting nodes per step; it was about 200 before the drive bass). That is fine on desktop; it has not been tried on a low-end phone.
- Pause freezes tweens (`tweens.pauseAll()` sets a flag) and audio only. `this.time` and camera effects keep running, so pausing during the level fade lets the new level load behind the PAUSED overlay. Harmless today; worth fixing when the scene is split up for Vite.

## Roadmap (agreed or proposed, in rough order)

1. **Real-device test** on the Pixel, in its Firefox-based browser (`python3 serve.py`, then the address it prints). Taps and music work there as of 2026-12-18; swipes are untried. Still to do: tune the swipe distance, touch zones and difficulty, and check frame rate.
2. **Move to Vite + Capacitor** for the APK: split `index.html` into modules (constants, music, art, cars, scene), `npm install phaser@4` instead of the CDN, bundle the font file locally, `npx cap add android`, build in Android Studio. Phaser's official Capacitor tutorial covers touch controls, resizing and safe areas. Keep the 270x480 + FIT approach.
3. **Proposed visuals** from the research: scrolling sun stripes ("scan the sun"); obstacles timed to the beat but kept rare (Neon Drive style, but casual).
4. **Optional real art**: PixelLab or Retro Diffusion sprites can replace any texture by key without touching game logic (player needs 15 frames `pc0C..pc4R`, traffic 3 views each). A replaced hazard also needs its `_s` and `_b` outline textures, which `solidMask` and `outlineTex` can build from the new image's alpha.
5. More obstacles from docs/research.md pass 4, in its order: truck and cutter traffic, a neon slick that skids, a close-pass bonus, one themed hazard per level, rare beat-synced rows.
6. Music follow-ups from pass 5: a second pass through the form that differs from the first, speed opening up the hats, a stinger at x5.
7. Nice to have: settings screen (music volume, CRT, reduce motion), day-of-week theme rotation.
