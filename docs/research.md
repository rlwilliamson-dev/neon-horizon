# Research notes

Collected 2026-12-18 while building the prototype. Each finding lists what was applied.

## Engine and Android path

- Phaser 4.0.0 shipped 2026-04-10 with a rebuilt WebGL renderer; 4.2.1 (2026-07-09) is the pinned CDN version; 4.3.0 came out 2026-12-10. The repo ships AI agent "skills" for Phaser subsystems in `skills/`.
  Sources: https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md, https://gamedev.net/news/4825-phaser-v421-released/, https://newreleases.io/project/npm/phaser/release/4.3.0
- Capacitor is the standard way to ship a Phaser game to Android; Phaser has an official tutorial (touch controls, resizing, safe areas, live device debugging). Shipped example: Gate Militia (Phaser 3.90 + Capacitor 8) on Google Play. A forum thread shows common APK pitfalls (white screens, texture failures, orientation) with oversized canvases.
  Sources: https://phaser.io/tutorials/bring-your-phaser-game-to-ios-and-android-with-capacitor, https://capacitorjs.com/docs/guides/games, https://phaser.io/news/2026/06/gate-militia-math-gate-army-shooter-built-with-phaser-now-on-google-play, https://phaser.discourse.group/t/phaser-3-capacitor-android-apk-white-screens-texture-rendering-failures-and-orientation-issues/15571

## AI art tools (for later)

- PixelLab: pixel-art characters with skeleton or text animation, 4/8-direction rotations, tilesets, UI; Aseprite plugin, MCP server and REST API. Pricing seen only on a third-party listing (from $12/mo), unverified.
  Sources: https://pixellab.ai/, https://www.pixellab.ai/llms.txt, https://ai.g2.com/marketplace/tools/pixellab
- Retro Diffusion: grid-aligned, limited-palette pixel art models trained with pixel artists; has an MCP server with 90+ styles. Paid credits.
  Sources: https://help.scenario.com/articles/4202673551-retro-diffusion-models-the-essentials, https://mcpservers.org/vi/servers/retro-diffusion/retro-diffusion-mcp

## 16-bit car sprites from every angle

- OutRun (arcade) used 9 angled car sprites per road-slope angle, and mirrored the turning frames horizontally to save sprite memory (the badge flips when you turn).
  Source: https://www.ukvac.com/forum/threads/out-run-the-arcade-software-development-kit.40802/
- In a bend an OutRun-style car yaws away from the camera in two steps, revealing a strip of its side (pillars, windows, the side of the tail light); its lower half is flared a little wider so it looks planted. (Search snippet only; the GitHub page itself could not be fetched due to a fetch-service rate limit.)
  Source: https://github.com/baiers/Outrun-gps
- Pico Racer, borrowing from Lankhor's Vroom: cars are rear, middle and front sections; when the car moves sideways the rear wheels shift relative to the front, which sells the yaw.
  Source: https://www.moddb.com/games/pico-racer/tutorials/perspective-tricks-in-pico-racer
- Pre-rendering a 3D model to pixel sprites is a standard way to get consistent views from all angles.
  Source: https://jsabbott.artstation.com/blog/YQaAw/tutorial-creating-2d-pixel-art-style-isometric-sprites-from-a-3d-model-in-blender
- Shading: pick one light source and shade consistently; avoid pillow shading.
  Source: https://medium.com/pixel-grimoire/how-to-start-making-pixel-art-4-f57f51dcfa02

Applied: 3D lofted car meshes rendered at 5 yaw angles x 3 lane views, one light direction, no sprite rotation.

## Synthwave visual language

- Signature elements: neon horizon, magenta-cyan palette, wireframe grid, chrome lettering, sports-car silhouettes, night-drive glow. Motion advice: move the grid toward the viewer, pulse the neon, scan the sun.
  Source: https://trends.daisyui.com/trend/synthwave-outrun/
- Artist Gajšek builds images from elements that emit light and surfaces that reflect it.
  Source: https://www.pressreader.com/australia/3d-world/20201103/283527978316760
- Typography: chrome sans-serif paired with handwritten neon text; neon pink and cyan dominate.
  Source: https://www.aesdes.org/?p=48065
- Slipstream (solo-developed sprite-scaling racer) offers Pixelated, CRT and NTSC filters.
  Source: https://racinggames.gg/article/outrun-inspired-arcade-racer-slipstream-coming-to-consoles
- Retro shader packs combine pixelation, limited palettes, scanlines, vignette, dithering and chromatic aberration.
  Source: https://assetstore.unity.com/packages/slug/313003
- Afterglow Interstate: every part of the environment pulses with the beat. Neon Drive: custom tracks synced to the roadblocks.
  Sources: https://store.steampowered.com/app/5504960, https://store.steampowered.com/app/433910

Applied: beat-synced grid/edges/glow/pools/sun, wet-road sun reflection, neon streetlights with light pools, chrome + slanted neon title logo, shooting stars, CRT scanlines + dithered vignette (toggle, under the HUD).
Not yet applied: scrolling sun stripes; beat-timed obstacles.

## Reference images (docs/references)

- `scene-reference-outrun-sunset.png`: Ryan's composition reference (camera height, centred car, fixed background).
- `car-reference-rear.png`, `car-reference-side.png`: Ryan's car style references (curvy wedge, louvered rear glass, side intakes, five-spoke rims).
- `bug-old-side-view.png`: the rejected flat side-panel approach.
- `current-car-sprites.png`, `current-gameplay.png`: state at handoff.
