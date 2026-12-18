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

# Pass 2: readability, mountains, palms, and a 16-bit asset review

Collected 2026-12-18 after Ryan's feedback: the sun reflection on the road made it hard to see what was coming, the mountains looked like pyramids, and the palms still looked weird and needed variety and random spacing. Two sprite archives (MobyGames and The Spriters Resource) sat behind bot checks, so I could not study ripped OutRun sprites directly; Slipstream's store screenshots stood in as the modern pixel-art reference.

## Readability comes first

- Slynyrd's 2026 landscape tutorial says backgrounds in real-time action games may need to be muted or simplified so the sprites contrast against them, even at some cost to the scene.
  Source: https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds
- Horizon Chase Turbo's team built scenery as low-poly objects meant to be recognisable at 200 mph through colour and silhouette, not detail. Their technical art director described starting from the Super Nintendo's limits and adding modern techniques on top.
  Sources: https://gamingbolt.com/horizon-chase-turbo-interview-recovering-the-retro-arcade-racer, https://www.killscreen.com/where-horizon-chase-retro-futurism/
- General readability advice: push backgrounds back in value and saturation before adding detail, and make every hazard readable as a filled shape. Xbox's accessibility guidelines suggest outlines or borders around characters and a high-contrast mode. (Search summaries; I did not read these pages in full.)
  Sources: https://bugnet.io/blog/readable-game-art-why-clarity-beats-detail, https://gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game, https://devdocs.xbox.com/gaming/accessibility/xbox-accessibility-guidelines/102
- Slipstream (ansdor, 2018) keeps its asphalt dark with no bright reflection on it, so the cars ahead always read. Its modding toolkit renders car sprites from a Blender file, the same idea as our pre-rendered 3D cars.
  Sources: https://store.steampowered.com/app/732810/Slipstream/, https://ansdor.itch.io/slipstream-toolkit

Applied: the road reflection is now a narrow, faint column (120x220 at alpha about 0.3, was 200x440 at 0.5 to 0.75) with no horizontal bands. The orange bands looked like barriers and sat right where hazards appear. The dash-coloured glow down the middle of the road is shorter and fainter.

## Mountains

- Slynyrd builds depth with atmospheric perspective: the nearest plane is the most saturated with the strongest light and shadow contrast, and each plane further back gets less saturated, lighter, and closer to the sky's hue. He adds a haze band along the bottom of each range to blend it into the ground, and keeps a whole scene to about 15 colours. His step images show ridgelines of many uneven peaks with steep and gentle sides, and each peak split into a light face and a shadow face along diagonal ridges.
  Source: https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds
- Synthwave art usually treats mountains as dark silhouettes or wireframes in front of the sun with a bright edge on the ridge. (Stock and tutorial listings only; nothing authoritative on rim lighting.)
  Sources: https://blog.spoongraphics.co.uk/tutorials/how-to-easily-create-retro-landscapes-with-an-80s-aesthetic, https://blenderartists.org/t/synthwave-mountains/1636357

Applied: ridgelines from midpoint displacement instead of alternating high and low points (that pattern is what made the pyramids), three ranges coloured by atmospheric perspective, a lit face on the sun side of each main peak, a glow-coloured haze band at each base, and the neon rim kept on the ridges.

## Palms and roadside placement

- Brandon Sheffield on placing scenery in Oh, Deer! Alpha (a pseudo-3D racer): trees placed in straight lines looked wrong, because "trees don't grow in perfect straight lines". Using aggressive sine waves to fake randomness worked, and several rows with different wave strengths a few hundred pixels apart read as one natural grove. Scattering small rocks at the foot of the cliffs was what made them read as cliffs. He also cut distant scenery nobody noticed at speed to save frame rate.
  Source: https://www.gamedeveloper.com/design/asset-placement-in-a-pseudo-3d-world-tricks-of-the-trade
- Slipstream's palms: thick trunks with ring bands that curve and lean different ways; broad fronds that arch out and droop, light on top and dark underneath; planted in groves of three to five at different heights.
  Source: https://store.steampowered.com/app/732810/Slipstream/ (screenshots)
- Slynyrd on plants in pixels: embrace abstraction rather than forcing realistic detail. I found no dedicated 16-bit palm tutorial; the itch.io and OpenGameArt palms are reference sprites under CC-BY licences, not used here.
  Sources: https://www.slynyrd.com/blog/2019/3/7/pixelblog-15-plant-life, https://opengameart.org/node/138809

Applied: four palm shapes (tall, strongly curved, short and stocky, tall thin street palm with a dead-frond skirt). Fronds are a midrib arching out with the leaflets hanging below it as a ragged fringe, which is how a pinnate frond reads side-on. Placement is now groves of one to four at uneven gaps, each side of the road on its own schedule, trees staggered in depth and distance from the road. Streetlights stay evenly spaced because they are the planned part of the roadside.

## OutRun and stage identity

- Yu Suzuki moved OutRun's course from the US to Europe because the American scenery did not vary enough; he spent about two weeks driving through Europe for references. Accounts say roadside objects had to stay recognisable when seen for only a few seconds. (From search summaries of these articles; I did not read them in full.)
  Sources: https://www.timeextension.com/features/flashback-yu-suzukis-real-life-200kph-drive-to-create-outrun, https://www.generationamiga.com/2026/08/20/out-run-how-yu-suzukis-european-road-trip-shaped-segas-1986-arcade-classic/
- In OutRun-style roads, the alternating light and dark bands across the road are the unit of distance ("segments"), and they are a large part of the sense of speed.
  Sources: https://www.gamedeveloper.com/design/asset-placement-in-a-pseudo-3d-world-tricks-of-the-trade, https://www.extentofthejam.com/pseudo/

## Proposals for the rest of the game (not applied)

Ordered by what I think helps most per hour of work.

1. Hazard outlines. A 2 px dark outline around cones, barriers, tapes and traffic, the usual 16-bit way to lift sprites off a busy background. It would do more for seeing hazards early than any further change to the reflection. Applied 2026-12-18, at one canvas pixel. It had to be drawn at runtime rather than in `tex()`: hazards spawn at about 1/30 scale and a baked outline is gone by mid-distance (see CLAUDE.md, Hazard outlines).
2. Road segments. Alternating light and dark bands across the road surface, or rumble strips along the edges, moving with `dist`. Right now speed shows only in the grid and lane dashes; the road itself is a flat fill. Small to medium.
3. Desert plants instead of blob bushes. The bushes read as rocks. Agave or yucca rosettes with spiky silhouettes would say "desert highway" at a glance, which is the Horizon Chase point about silhouette. Small.
4. Cloud bands. Swap the ellipse clouds for long, thin bands with lit undersides in the glow colour, as in Ryan's composition reference. Small.
5. Per-level palette. Map `pixelize` to a fixed palette per level (16 to 24 colours) instead of 16 steps per channel. Slynyrd does a whole scene in about 15 colours; it would tie the art together and remove the stray in-between colours dithered gradients leave. Medium, and the glows may lose some smoothness.
6. A signature roadside object per level, so each level feels like a new stretch of road the way OutRun's stages do: billboards on level 2, power pylons on level 3, neon arches on level 4. Medium.
7. Mountain texture. A few darker diagonal gully streaks on the shadow faces, as in Slynyrd's ranges. Small.
8. Scrolling sun stripes, already on the roadmap.

# Pass 3: 80s synthwave colour

Collected 2026-12-18 after Ryan said the palms were still the same colour and looked out of place.

## What synthwave palettes are made of

- On Lospec, the most downloaded palette tagged synthwave is Outrunner 16 by sudo_whoami (1,994 downloads when read). It is two eight-step ramps and nothing else: plum to magenta to pink to near-white (`4d004c 8f0076 c70083 f50078 ff4764 ff9393 ffd5cc fff3f0`) and navy-black to blue to cyan to pale aqua (`000221 000769 00228f 0050c7 008bf5 00bbff 47edff 93fff8`). No greens, browns or greys, and its darkest colours are a plum and a navy rather than black. Cybear9 is a single warm ramp from yellow through red to a navy-black. Tropical Heat by Jude Buffum is the tagged palette with greens in it (`094774 11795c 3aa02d 7fc92a`), set beside magentas (`bf1db0 ff007d`) over indigo darks: tropical plants inside a neon palette. (Colours read from Lospec's palette JSON.)
  Sources: https://lospec.com/palette-list/tag/synthwave, https://lospec.com/palette-list/outrunner-16, https://lospec.com/palette-list/tropical-heat, https://lospec.com/palette-list/cybear9
- Joel Chan's outrun breakdown: the palette has more blacks than whites; cyan and magenta are the staples, possibly from the default four-colour palette of IBM's CGA (black, white, cyan, magenta), which he gives as a belief rather than a fact, and from Blade Runner's blues and street neon. He also notes neon comes in every hue, so a green neon sign does not break the look, and the grid is usually magenta or cyan on dark blue or black.
  Source: https://medium.com/@cywjoel/outrun-the-aesthetic-deconstructed-dbd3cd8679b7
- ColorArchive separates at least two 1980s colour systems that now both get called "80s": Memphis design (clashing primaries at full saturation) and Miami Vice (pastels at medium saturation that look luminous because of the dark around them). It calls synthwave a modern digital take that pushes saturation and adds gradients and glow, and advises using one part of the vocabulary rather than all of it at once. A commercial guide, so treat it as informed opinion.
  Source: https://color-archive.vercel.app/guides/1980s-neon-color-palette-guide/
- Miami Vice's palette reportedly came from a colour-theory lesson Michael Mann had with his wife Summer, an artist, and became a strict three-colour rule for the first two seasons; costume designer Jodie Tillen described it as no earth tones, no primaries, all pastel. (Search summaries of these articles.)
  Sources: https://mentalfloss.com/article/77272/20-fashionable-facts-about-miami-vice, https://www.hollywoodreporter.com/lifestyle/style/miami-vice-michael-mann-costume-designers-interview-menswear-1235961920/
- Design write-ups describe the usual synthwave structure as warm sunset tones (orange, pink, magenta) against cool accents (cyan, purple) over an inky base. (Search summaries.)
  Sources: https://chrislemke.github.io/website_designs/examples/Synthwave.html, https://trends.daisyui.com/trend/synthwave-outrun/

## Why our palms looked out of place

Every palm and bush colour was the level's `rim` colour darkened. `rim` sat 9 degrees of hue from the grid on level 1 (321 against 312), matched the grid exactly on level 2 (186), and matched the road edges and mountain rims on level 4. Every colour in `LEVELS` is at 100% saturation. So the plants were the same hue and saturation as the wireframe around them and differed only in lightness: they read as more neon tubing, and nothing in them said "plant". They also had one light, where synthwave scenes light things warm from the sun and cool from the sky.

Applied: each level now has a `plant` palette, used by palms and bushes: a three-step leaf ramp, two bark tones, a warm `key` light and a cool `rim` light. The leaf hue is picked to sit away from that level's grid, and the leaves stay at moderate saturation (44 to 75%) so the lights, at full saturation, are what glow. That is the Miami Vice idea of colour made luminous by the dark around it, rather than more neon.

| Level | Grid | Leaves | Key light | Rim light |
|---|---|---|---|---|
| 1 Sunset Strip | pink, 312 | teal-green, 163 to 169 | sun orange `#ffb35c` | cyan `#7ff6ff` |
| 2 Neon Dusk | cyan, 186 | magenta, 295 to 315 | gold `#ffc46e` | cyan `#00e5ff` |
| 3 Midnight Run | cyan, 184 | moonlit indigo, 234 | moonlight `#e8eaff` | pink `#ff71ce` |
| 4 Ultraviolet | violet, 272 (pink edges) | green, 144 to 150 | pale pink `#ffd1ff` | cyan `#00f0ff` |

The key light runs along the road-facing side of the trunk and the midribs of the side fronds; the rim light runs along the far side of the trunk and the midribs of the upright fronds at the back of the crown.

## Colour proposals (not applied)

1. Saturation hierarchy everywhere. Everything in `LEVELS` is fully saturated, so nothing outranks anything. Pulling the mountains, city blocks and ground down in saturation would leave the grid, road edges, signs and key lights as the things that glow.
2. A hazard colour nothing else uses. Cones are orange and barriers red and white, the same warm range as the sun, its reflection and now the palms' key light. Combined with the dark outlines from pass 2, a colour reserved for hazards would make them the first thing the eye finds.
3. Ramp-based level palettes. Define each level as a warm ramp and a cool ramp the way Outrunner 16 does, darkest steps plum and navy rather than black, and map `pixelize` to it (pass 2, proposal 5).
4. Give hues roles per level. On level 2 the grid, edges, mountain rims and windows are all the same cyan, and on level 4 the edges, rims and glow are all the same pink. One hue for the road and its opposite for the sky and city would separate the planes.
