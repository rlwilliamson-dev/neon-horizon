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

# Pass 4: what other games put on the road

Collected 2026-12-18 after Ryan asked what obstacles games like this use. Neon Horizon's limits shape what transfers: three lanes, steering by tapping left or right, no jump or duck, no game over (a hit costs speed and the combo). I read the Road Fighter and Lotus Wikipedia articles and Neon Drive's Steam page myself; everything else comes from search summaries of the linked pages and is marked as such.

## Arcade road games

- **Road Fighter** (Konami, 1984) gives each traffic colour its own behaviour. Yellow cars drive straight and come in numbers. Red cars change lane once, to get in your way. Blue cars change lanes in varying ways and try to hit you. Trucks drive straight and destroy you outright. Patches of oil make you spin out, and if you don't correct the spin you hit the barrier and lose fuel. Fuel is refilled by touching a special multicoloured car, so one kind of traffic is a pickup.
  Source: https://en.wikipedia.org/wiki/Road_Fighter
- **OutRun** (Sega, 1986): crashing into traffic or scenery costs time, not lives, close to our no-game-over rule. The challenge comes from the road: curves, crests and dips hide the traffic until late. Traffic only ever drives your way, the number of lanes changes between stages, and trucks are the main obstacle because they are much slower than you. In the desert the road itself is hard to see under drifted sand. (Search summaries of Wikipedia, Giant Bomb and Sega Retro.)
  Sources: https://en.wikipedia.org/wiki/Out_Run, https://giantbomb.com/wiki/Games/OutRun
- **Lotus Esprit Turbo Challenge** (Magnetic Fields for Gremlin Graphics, 1990): the hazards depend on the scenery the track runs through: slippery road on the winter courses, road blocks, slippery puddles and wooden logs. For **Lotus Turbo Challenge 2**, search summaries list rain, lightning, fog, snow, commuter traffic, tunnels, bridges and level crossings, with each stage built round one theme such as forest, night, motorway, fog or snow.
  Source: https://en.wikipedia.org/wiki/Lotus_(video_game_series)
- **Spy Hunter** (arcade, 1983): oil slicks and smoke screens are weapons you drop behind you, and the enemy cars try to run you off the road. Combat, so little transfers. (Search summary.)
  Source: https://en.wikipedia.org/wiki/Spy_Hunter
- **Cruis'n USA** (arcade, 1994): cows and deer on the road that burst into chunks when hit; the Nintendo 64 port took them out. (Search summary of a fan data-mining wiki, so less certain.)
  Source: https://datacrystal.tcrf.net/wiki/Cruis%27n_USA_(Nintendo_64)/Notes
- **OutRun 2** (2003) turned cones into a goal. In Heart Attack mode the passenger asks for stunts along the route: pass a number of cars in a stretch, drift, keep to marked lanes, knock over cones, don't hit anything. One challenge has you run over blue cones while avoiding yellow ones. (Search summaries of GameSpot, GamesRadar and Wikipedia.)
  Sources: https://en.wikipedia.org/wiki/OutRun_2, https://www.gamespot.com/reviews/outrun2-review/1900-6111602/

## Synthwave and music games

- **Neon Drive** (Fraoula, 2016): lane-switching dodging with "roadblocks" and "dead-ends" tuned to each level's music, plus exploding enemy spaceships and perspective changes mid-level. The store page says it tests "reaction time and short-term memory", which is the developer's own pitch. Reviewers in search summaries found it very hard and said some obstacles can't be recognised in time on a first run. Memorisation is the opposite of what a casual game wants.
  Source: https://store.steampowered.com/app/433910
- **Audiosurf** (2008): blocks laid out by the song on a three-lane track. Coloured blocks are collected and matched; in the Mono modes, grey blocks are to be avoided and coloured ones are worth more the longer you go without hitting a grey. (Search summary.)
  Source: https://en.wikipedia.org/wiki/Audiosurf
- **Horizon Chase Turbo** (2018): traffic is the hazard reviewers complain about most; fuel cans sit at fixed points on the lap and you drive into them; weather (rain, snow) and dirt roads change the handling. (Search summaries of reviews.)
  Source: https://gamingtrend.com/reviews/racing-at-breakneck-speeds-horizon-chase-turbo-review/
- **Slipstream** (ansdor, 2018): traffic dodging against a clock and rivals, with drafting behind cars to slingshot past. (Search summaries; none went into detail.)
  Source: https://store.steampowered.com/app/732810/Slipstream/

## Casual lane runners and mobile traffic games

- **Subway Surfers**: moving trains, poles, tunnel walls and barriers; barriers are cleared by jumping over or rolling under, which needs inputs we don't have. Moving trains are the part that carries over: hazards that close faster than the ground. (Search summary of Wikipedia.)
  Source: https://en.wikipedia.org/wiki/Subway_Surfers
- **Traffic Racer** (Skgames): a Two-Way mode where driving on the oncoming side pays extra, and bonus points for overtaking closely at over 100 km/h. Traffic becomes something to use, not just avoid. (App Store listing, from a search summary.)
  Source: https://apps.apple.com/app/id547101139
- General runner design advice in search results: telegraph before the player commits, make the warning as strong as the consequence, and never trade readability for difficulty.
  Source: https://www.gamedeveloper.com/game-platforms/designing-for-difficulty-readability-in-arpgs

## What fits Neon Horizon

The useful split is by the decision a hazard asks for, since we only have lane changes. Right now there is one decision: get out of this lane before that thing arrives. Cones, barriers and cars differ only in looks and in how fast they close.

1. Roadworks. A lane closed for a stretch by a line of cones, with a flashing amber arrow board at the start (Lotus road blocks, Cruis'n construction). New decision: commit to a lane for a while. Very readable, reuses the cone art, and `fits()` can treat it as one long object. Applied 2026-12-18: every piece of the closure has to pass `fits()`, which keeps it fair without a special case.
2. Traffic with personalities, after Road Fighter. A slow truck: big, easy to see, closes slowly, blocks its lane for a long time. A "cutter" that signals and moves into the player's lane far ahead, which is the existing lane change aimed instead of random. Both stay fair through `fits()`. Applied 2026-12-19. Trucks come from level 3, about a fifth of the traffic rising to under a third, close at 0.42 to 0.5 of road speed and never change lane. Cutters come from level 6: a car in another lane blinks its signal fast as it passes 24 units out (or later, up to 20, if the player was in its lane), moves one lane toward the player 2.5 units after that, and is in the new lane 4 units later, by 13.5 at the latest. The move goes through `fits()` like any lane change, so it is refused if it would close the road.
3. A slick that skids instead of crashing (Road Fighter oil, Lotus puddles). A rainbow neon puddle that throws the car into a short fishtail with steering held for half a second, no speed loss. It gives us a second, milder kind of hit, and the drift frames and smoke already exist. The lane after it must be kept clear for the lockout, which `fits()` can do.
4. Close-pass bonus (Traffic Racer). Points for passing a car in the next lane at speed, shown as a popup like the tape score. Turns traffic into an opportunity and suits the combo multiplier.
5. One themed hazard per level (Lotus's scenery hazards, pass 2 proposal 6). Tumbleweed rolling across the lanes on Sunset Strip would be our first hazard that moves sideways, which is a timing decision rather than a lane one.
6. Beat-synced rows, kept rare (Neon Drive, Audiosurf; already on the roadmap). A pattern of cones landing on the bar downbeat every so often, never a memory test.

Left out on purpose: anything needing jump or duck; fog or crests that hide hazards (readability came first in pass 2); instant-fail hazards like Road Fighter's trucks; oncoming traffic, which closes at road speed plus its own and is too fast for a game meant to be played while waiting around, though a late looped level could try it.

# Pass 5: synthwave music

2026-12-18. Ryan: "right now it's a bit bland", and he wanted better songs that loop and change. The old engine played one 4-bar loop per level at 100 BPM. Only the chord progression changed between levels; the drums, bass rhythm, arpeggio and sounds were the same everywhere, and nothing ever happened inside a loop. A loop that never develops is what makes background music read as bland, so most of this pass is about arrangement, not sounds.

## What the genre is built from

- **Tempo.** Wikipedia gives common synthwave tempos as 80 to 118 BPM, with more upbeat tracks at 128 to 140. Production guides in search results disagree a little: one says a lot of tracks sit around 100 to 110, another puts the sweet spot at 108 to 118, and they tie the faster end to the darker styles. Native Instruments' walkthrough starts at "an unhurried 100 BPM". This pass ran 96 (Neon Dusk, the dreamy one), 104, 108 and 112 (Midnight Run, the dark one); pass 6 raised them to 118 to 128.
  Sources: https://en.wikipedia.org/wiki/Synthwave, https://www.native-instruments.com/blogs/blog/synthwave
- **Subgenres.** Wikipedia names dreamwave, darksynth and scifiwave, and describes darksynth as a move away from the bright "Miami Vice vibes" toward John Carpenter and Goblin horror scores. Search results describe outrun as the bright, driving branch (Kavinsky, Mitch Murder) and dreamwave as slower and softer. The four songs take one flavour each so the levels sound different, not just transposed.
- **Drums.** The Native Instruments track is the standard pattern: kick on every beat, snare on 2 and 4, 16th hats with the hats on 2 and 4 removed so the snare has room, and one quiet 32nd hat just before beat 3 to give the rigid pattern a little funk. Its fill is two toms on 16ths over the last two beats with a crash on the next downbeat.
- **Gated reverb.** The 80s snare. Sound on Sound's account: during Peter Gabriel's third album, with Steve Lillywhite producing and Hugh Padgham engineering, the AMS reverb returns happened to be patched through noise gates, and the reverb was heard being cut off short. Phil Collins played on that album and took the sound to "In The Air Tonight", which is why he usually gets the credit. AMS then sold it as the "Non Linear" preset. To recreate it: a medium room reverb into a gate with instant attack and release, triggered from the drum rather than the reverb. We skip the gate and make the impulse response itself: dense and nearly flat for 240 ms, then cut. That is what the gate's output looks like, and it costs nothing at run time. (One tutorial in search results suggests a 150 to 250 ms gate; that is one person's starting point, not a standard.)
  Source: https://www.soundonsound.com/sound-advice/q-how-do-set-gated-reverb
- **Bass and the pump.** The Native Instruments bass plays every other 8th, syncopated against the kick, under a 16th "driving synth" that leaves out the notes on the first beat of each bar. Every non-drum track then goes through a compressor keyed from the drums, which is the breathing, pumping sound of the genre. We do the pump directly: each kick dips the synth bus to 30% and lets it swell back.
- **Harmony.** Minor keys with chords borrowed from the relative major. eMastered's list of progressions from real tracks includes The Midnight's "Crystalline" (Fm, Dbmaj7, Eb, Dbmaj7: i VI VII VI with major sevenths, which it calls "the backbone of a great melodic synthwave track") and Droid Bishop's "Through the Night", which opens on a flat II for a darker, noir feel. Native Instruments' article on minor progressions analyses i VI III VII as Am F C G, our old level 1 loop (from a search summary). The new songs use i VI III VII (Sunset Strip, Ultraviolet), the Crystalline loop (Neon Dusk), and a flat-II verse (Midnight Run). Each chorus ends on a major V or dominant 7 (E, C#7, B7) borrowed from harmonic minor, so the chorus pulls back to the tonic each time round.
  Sources: https://emastered.com/blog/synthwave-chord-progressions, https://www.native-instruments.com/blogs/blog/minor-chord-progressions
- **Sounds.** Detuned saw pads with chorus, a square or saw arpeggio through an echo, and a lead on top. The Juno-60 and Juno-106 chorus comes up again and again. The chorus is a bucket-brigade delay swept by a slow LFO; a secondhand forum claim puts the Juno's chips at 0.64 to 12.8 ms. Sound on Sound's general chorus guidance says a fraction of 1 Hz gives a gentle chorus. We use two 7.5 ms delays swept in opposite directions at 0.55 Hz, one per stereo side. I did not find verified Juno LFO rates; ours were picked to sound like the effect, not measured from one.
  Sources: https://electricdruid.net/investigations-into-what-a-bbd-chorus-unit-really-does/, https://www.eventideaudio.com/?p=154482 (the forum claim), https://www.soundonsound.com/techniques/more-creative-synthesis-delays
- **Arrangement.** This is the part we lacked. The Native Instruments track starts with beats and atmosphere, then brings in a new part every 4 bars (rhythm synth bar 5, sweep bar 9, wind bar 13), the driving synth and bass at bar 17, strings at 25, then drops parts out at 33 and 41. Arrangement guides in search results describe the usual shape: intro, verse, chorus, a stripped-back breakdown that keeps a thin arpeggio going, then a final chorus with extra energy. Sections are usually 8 bars, sometimes 4 or 16.
  Source: https://www.native-instruments.com/blogs/blog/synthwave

## How games make music change

- Wikipedia's adaptive music article names two techniques. Vertical orchestration adds and removes layers of one continuous piece, which suits small changes in intensity; Dead Space 2 mixes four layers by a "fear" level. Horizontal re-sequencing moves between pieces: a crossfade, a change that waits for the current phrase to end ("phrase branching"), or a short bridge written to join the two. LucasArts' iMUSE (first used in Monkey Island 2, 1991) synced music to game events. Sound Shapes builds its music out of what the player collects, and Rez delays sound effects so they land in time with the music.
  Source: https://en.wikipedia.org/wiki/Adaptive_music
- OutRun (1986): Hiroshi Kawaguchi's soundtrack ("Magical Sound Shower", "Passing Breeze", "Splash Wave") is chosen on the car radio before the drive. The arcade board's sound was a YM2151 FM chip plus Sega PCM; the summaries did not say which parts each one played. (Search summaries of Wikipedia and VGMRips.)
  Sources: https://en.wikipedia.org/wiki/Out_Run, https://vgmrips.net/packs/topic/22

## What we built

Four songs, one per level, all still synthesized at run time:

| Level | Song style | BPM | Key | Verse | Chorus |
|---|---|---|---|---|---|
| 1 SUNSET STRIP | bright outrun | 124 | A minor | Am F C G | F G Em Am F G C E |
| 2 NEON DUSK | dreamwave, square lead | 118 | D minor | Dm Bbmaj7 C Bbmaj7 | Bbmaj7 C Am7 Dm Gm7 Am7 Bbmaj7 C |
| 3 MIDNIGHT RUN | darker, galloping bass, saw stabs | 128 | E minor | Em F Em D | C D Em Em Am C B7 B7 |
| 4 ULTRAVIOLET | synth-pop, brass lead | 126 | F# minor | F#m D A E | D E C#m F#m D E C#7 C#7 |

Each song runs intro (4 bars), verse (8), chorus (8), breakdown (4), final chorus (8), then loops to the verse. That's 32 bars, 63 to 68 seconds at the pass 6 tempos in the table (69 to 80 at this pass's), about one level. Per the research:

- Layers come in by section. The intro opens a lowpass over four bars and brings in the kick halfway. The verse adds the band and a bell hook. The chorus adds the lead melody, claps and off-beat open hats. The breakdown drops the drums and plays the first half of the melody softly, then a riser and snare roll bring the final chorus in, with the lead doubled an octave up.
- Gated reverb on the snare, claps and toms; a crash on each section's first beat; a snare or tom fill on its last; a pickup at the end of every 4-bar phrase.
- Sidechain pump on the synth bus, Juno-style chorus on the pads, ping-pong dotted-eighth echo on the arpeggio, bells and lead.
- Horizontal re-sequencing for levels, with phrase branching: a level change waits for the bar line, the half bar before it becomes a snare roll, and the new song starts from its intro.
- Vertical layers for the combo: 16th hats at x2, the arpeggio doubled at x3, the lead doubled and a high bell over the hook at x4 and x5. A hit resets them and muffles the band for half a second.
- After Rez, the tape pickup blip plays the chord the band is on, so it is always in key. It is not delayed to the beat: waiting for the next 16th (up to about 140 ms) would make pickups feel laggy, which is worse than being slightly off the grid.

How it was checked: `tests/music.cjs` renders each song offline. It writes WAVs and a spectrogram sheet, and prints each section's loudness and the energy in five bands. The first renders were dark: in the verses, the 2 to 6 kHz band sat about 22 dB under 120 to 500 Hz. Most of that came from the bass and the pad's doubled root. Fixes: the pad root doubling was removed, the pads and hall reverb highpassed, the bass taken down 3 dB, and the melodic parts and hats brought up. The choruses now carry 5 to 8 dB more energy from 2 to 6 kHz than the verses, which is the lift a chorus should have. All of this was judged from numbers and pictures, not by ear. How it sounds is Ryan's call.

## Proposals (not applied)

1. A second pass through the form that differs from the first, for runs that stay on one level past about 80 seconds: the hook up an octave, a different arpeggio, or a key change up a tone for the final chorus.
2. A music volume slider, already on the roadmap as part of a settings screen.
3. Speed in the mix: open the hats' filter a little with speed, so the music feels faster when the car is.
4. A per-level bonus stinger when the multiplier hits x5, written in each song's key.

# Pass 6: tempo, from Ryan's reference mix

2026-12-18. Ryan liked the songs but wanted them faster, to match the game. His reference was a YouTube mix, "ELYSIUM | 80's Synthwave Music // Synthpop Chillwave - Cyberpunk Electro Arcade Mix" on the ThePrimeThanatos channel, 82 minutes long. The description credits Retröxx and the New Electric Wave and Retrowave Touch labels. There is no tracklist or chapter list, so exactly which tracks it plays is unknown; "Elysium" itself is a Retröxx track.

I could not listen to it, so this pass works from tempo data, not from the sound:

- SongBPM, which uses Spotify's analysis, lists Retröxx at: Elysium 126 BPM (key A), Ascension 130 (A), Face Your Demons 125 (D), Midnight Chase 125 (C), Terra 104 (A), Recall 90 (G), Intro 85 (D), Strike Hard 161 (F), A Deathless Song 165 (F#). The driving tracks sit at 125 to 130. Tempo detectors often read double the felt tempo, so the 161 and 165 may be that or may be real (A Deathless Song is a Parkway Drive cover); I left them out.
- On Bandcamp, Retröxx tag their albums synthwave, metalwave and shredwave, and their records have guitars on them: the heavy end of the genre.
- Our songs ran 96 to 112, the slow end of the ranges in pass 5.

What changed:

| Song | Was | Now |
|---|---|---|
| 1 SUNSET STRIP | 104 | 124 |
| 2 NEON DUSK | 96 | 118 |
| 3 MIDNIGHT RUN | 112 | 128 |
| 4 ULTRAVIOLET | 108 | 126 |

Neon Dusk stays the slowest, for contrast. At these tempos a song lasts 63 to 68 seconds, so the whole form, final chorus included, now plays inside one level (about 70 seconds); before, most songs were still going when the level changed. The choruses of songs 1, 3 and 4 also get a rolling 16th-note bass (`drive` in `SONGS`), the constant bass that faster outrun sits on, so the sidechain pump breathes on every kick. Neon Dusk keeps its 3-3-2 figure. Section loudness and band balance moved by less than 1 dB between the renders before and after, and peaks stay under 0.81.

Ideas from the reference not tried yet:

1. A distorted, guitar-like voice (a saw through a waveshaper) for Midnight Run's chorus, or a palm-muted chug doubling the drive bass, in the metalwave direction.
2. Tie the hat filter or the combo layers to speed (pass 5, proposal 3), so the music climbs with the car.

Sources: https://www.youtube.com/watch?v=yKS3R5Kf4Pk, https://songbpm.com/@retroxx, https://retroxxwave.bandcamp.com/album/face-your-demons, https://retroxxwave.bandcamp.com/album/crystal-ep

# Pass 7: fourteen songs

2026-12-18. Ryan: add ten more songs for variety, and make a few darker. No new research; this pass applies what passes 5 and 6 found.

Variety here means more than new chords. Four songs that differ only in progression still share one drum pattern, one lead sound and one hook voice, and after a few levels they blur together. So the new songs also differ in:

- **Drum feel.** Two new feels beside four on the floor: half time (snare on beat 3, kick on 1 and the "and" of 3), which reads as heavy while the 16th bass keeps it fast, and an electro break (the kick skips beat 2 and lands on the off-beats).
- **Lead sound.** A distorted lead: the two detuned saws go through a tanh waveshaper and a lowpass at 3.2 kHz standing in for a guitar cabinet. It is the nearest a synth gets to the metalwave guitars on the Retröxx records in pass 6. Also a triangle lead for the softest song, and resonant square leads.
- **Hook voice.** A pluck (two saws with a filter that snaps shut) beside the FM bell and the saw stab.
- **Harmony.** Major keys for the bright songs (D, E), city-pop major sevenths for Coastline, E dorian for Mirage, and for the dark ones the usual tools for darkness in minor keys: a flat second (Blackout's Db over C minor, the phrygian sound), the major V of harmonic minor (G7 in C minor, C in F minor), and a dominant seventh left hanging (Phantom's D7).

Each level theme now deals from a pool, so the mood still follows the scene:

| Level | Pool |
|---|---|
| 1 Sunset Strip | Sunset Strip, Palm Drive (D major), Coastline (city pop) |
| 2 Neon Dusk | Neon Dusk, Afterglow (dreamy, Eb major), Mirage (E dorian, break beat) |
| 3 Midnight Run | Midnight Run, Blackout (darksynth, 132), Deadlock (half time, 140), Phantom (cold, break beat) |
| 4 Ultraviolet | Ultraviolet, Laser Love (synth-pop, E major), Hyperdrive (electro, 134), Vendetta (darkwave) |

A shuffle bag per pool means a run hears every song in a pool before any repeats, and never the same song twice in a row. Tempos run 116 to 140.

How it was checked: every song is validated as the page loads (bar lengths, chord names, step counts). A script listed every melody and hook note outside its chord; in the new songs those are all passing notes, short neighbour notes, or one seventh, while the stronger off-chord notes are the held sixths, sevenths and ninths in the original four. Renders: no clipping (peaks 0.59 to 0.80), verses between -18.4 and -19.3 dB. Four choruses with square leads came out 1 to 2 dB louder than the rest, because a square wave puts more energy between 500 Hz and 2 kHz, so those leads got a `vol` trim and every chorus now sits between -17.0 and -18.0 dB. All fourteen also render in Firefox. As before, none of this says whether the songs are good; that is Ryan's call.

# Pass 8: finishing and failing a level

2026-12-18. Ryan: a level just rolls into the next one, there is no goal to complete and no way to fail, and he floated a health bar that ends the level after too many hits. I read the Juul essay, the OutRun, Beat Saber, Horizon Chase and Subway Surfers Wikipedia articles, the MacStories Neon Drive review, Neon Drive's Steam page and the Thumper manual myself. Everything marked "search summary" comes from search results and is less certain.

## What the game does now

- `update()` adds distance to `levelDist`, and when it reaches `LEVEL_LEN` (520) it calls `setLevel(level + 1)`: a fade, the next theme and song, a banner and a 16-unit breather. Nothing marks the end and nothing asks anything of the player.
- `hit()` sets 1.5 s of invulnerability, drops speed to 40% (it recovers over about a second), resets the combo and the music layers, and shakes the camera. Nothing counts hits, and only closing the page ends a run.
- `collect()` adds to the combo; the multiplier is `1 + floor(combo / 4)`, up to x5.

Measured by fast-forwarding three runs through levels 1 to 4 with a driver who never steers (stays in the middle lane). Hazards include roadworks cones; a hit inside the 1.5 s of invulnerability is not counted.

| Level | Length | Hazards | Tapes | Closures | Hits, never steering |
|---|---|---|---|---|---|
| 1 | 76 s | 69 to 84 | 16 to 20 | 2 to 3 | 18 to 19 |
| 2 | 71 s | 74 to 86 | 19 to 26 | 2 to 3 | 16 to 19 |
| 3 | 69 s | 81 to 111 | 16 to 21 | 2 to 4 | 19 to 20 |
| 4 | 66 s | 91 to 114 | 19 to 22 | 2 to 3 | 20 to 21 |

So a player who does nothing takes a hit every 3 to 4 seconds, and the invulnerability means a roadworks closure only ever costs one. How many hits a real player takes is unknown until someone plays it on the phone.

## How other games end and fail a stage

- **OutRun** (Sega, 1986): the goal is to reach each stage's checkpoint before the timer runs out; reaching it adds time; running out is game over. The road forks near the end of each stage, leading to one of five destinations, each with its own ending. Crashing costs time, not lives: Yu Suzuki disliked racing games where cars exploded on impact (Wikipedia, read directly; the crash detail is from Pass 4).
- **Neon Drive** (Fraoula, 2016), the closest match to Neon Horizon: tap left or right to change lanes, a synth track per level in sync with the obstacles. The first hit slows the car and a record-scratch distorts the soundtrack; a second hit is game over; checkpoints inside a level save you from restarting it (MacStories). Reviewers call it very hard; one says normal mode gives two or three checkpoints per song (search summary).
- **Thumper** (Drool, 2016): health is the beetle's shell. A hit chips it, and hitting a bonus-thump, which sits at checkpoints, gives it back. Each sub-level ends with bonuses (including NO DAMAGE) and a rank of C, B, A or S. The harder Play+ mode is one death and out (official manual).
- **Beat Saber** (Beat Games, 2018): an energy bar starts each song half full, fills as you cut blocks correctly, drains on mistakes, and ends the level when it empties (Wikipedia). A No Fail modifier lets you keep playing with an empty bar at a lowered rank (search summary).
- **Guitar Hero**: a rock meter rises with hit notes and falls with misses; Star Power pushes it up faster (search summary).
- **Road Fighter** (Konami, 1984): reach the finish before the fuel runs out. Fuel burns as you drive, crashes cost extra (sources disagree on how much), and touching a special car refills it (search summary).
- **Horizon Chase** (Aquiris): fuel refills on the track must be picked up to keep going, and you win by overtaking the field (Wikipedia).
- **Race the Sun** (Flippfly, 2013): the setting sun is the timer and speed boosts push it back. Challenges include clearing a region without a single collision (search summary).
- **Super Hexagon** (Terry Cavanagh, 2012): survive 60 seconds to clear a level and open its harder version (search summary).
- **Traffic Rider** (Soner Kara): career missions with targets such as a distance inside a time limit, a number of overtakes or a top speed, and close passes add time to the clock (search summary).
- **Subway Surfers**: a crash ends the run, and you can revive with keys or an advert; a hoverboard absorbs collisions for about 30 seconds (Wikipedia). Player guides describe a softer stumble: a glancing hit lets the inspector close in, and a second one soon after ends the run (search summary, community reported).

## The patterns

There are three ways these games fail you:

1. **A few strikes.** Neon Drive gives two. Thumper's shell absorbs a hit (the manual implies the next one kills). Subway Surfers' stumble gives two. Every failure traces back to one or two moments the player can name.
2. **A meter that drains with mistakes and refills with good play.** Beat Saber's energy, Guitar Hero's rock meter. Mistakes add up, and playing well earns them back.
3. **A resource that drains with time and faster on a crash.** OutRun's clock, Road Fighter's and Horizon Chase's fuel, Race the Sun's sun. The pressure is constant, and pickups (checkpoints, fuel, boosts) top it up.

Nearly every one of them has a way to earn health back by playing well: Thumper's bonus-thump, Beat Saber's correct cuts, Road Fighter's fuel car, Race the Sun's boosts. A level is cleared either by reaching a finish (a checkpoint, the end of the song, a distance) or by meeting a target (survive 60 seconds, a mission's objective). Thumper and Beat Saber then grade the clear, which gives a reason to replay a level without making failure any harsher.

## What research says about failure in casual games

Jesper Juul's essay "Fear of Failing?" (2009) sorts punishment into four kinds: energy (closer to losing a life), life (closer to game over), game termination, and setback (replaying part of the game or losing abilities). Casual downloadable games had been moving from lives to energy bars and timers.

He tested a small game on 85 players online. Those who failed some of the time and then finished rated it highest; those who finished without losing a life rated it lower (p = 0.06, close to significant). Players who blamed their failure on their own mistake rated the game higher than those who said it was too hard (p < 0.016). His conclusion was that casual games are not liked for being impossible to lose. They are liked for making failure cheap: failing is rarely tied to a big setback, and never to replaying a sequence mechanically. He cites Shopmania, whose designers found that removing the threat of losing made it feel like "interactive muzak".

For Neon Horizon:
- A fail state should make the game better, provided the setback is small. Retrying a 70-second level is small; starting the whole run again is not.
- Failure has to feel like the player's own doing. The hazard outlines, and `fits()` never walling off the road, already make every hit avoidable, and Juul's result says that matters.
- A grade on each clear gives a goal beyond surviving.

## Proposal (applied 2026-12-18)

Recommended:

1. **Shield.** Three neon segments under the score. A hit that counts (outside the 1.5 s of invulnerability) takes one. At zero the car is WRECKED. Thanks to the invulnerability, a roadworks closure still costs one segment at most.
2. **Earn it back with tapes**, as Thumper's bonus-thump and Beat Saber's correct cuts do: every 6 tapes collected restores a segment, up to 3. A level offers 16 to 26 tapes, so a player who grabs half of them earns one or two back. The shield refills at the start of each level.
3. **A finish line.** A thin progress bar across the top of the HUD fills with `levelDist / LEVEL_LEN`. A neon FINISH gate is spawned at `ZFAR` so it reaches the car at the end of the level, and no hazards spawn in the last stretch before it.
4. **LEVEL CLEAR.** Crossing the gate stops spawning and shows hits taken, tapes collected and best combo, with one to three stars: 1 for finishing, 2 for one hit or none, 3 for no hits (Thumper's NO DAMAGE). Tap to drive into the next level. Stars per level are kept in localStorage.
5. **WRECKED.** On the last hit the car spins out, the band winds down (a longer, deeper version of the hit muffle), and the screen offers RETRY LEVEL n, which restarts that level with a full shield and the score as it stood when the level began, or TITLE. The best score still counts.

Considered and set aside:
- **A clock (OutRun).** Hits already cost 60% of your speed for about a second, so a timer would turn each hit into lost time and failure would come from many small losses. That fits the arcade look, but the clock presses the whole time, which is wrong for a game you play while waiting around.
- **Fuel (Road Fighter, Horizon Chase).** Makes tapes something you must have rather than a bonus, and changes what the game is about.
- **Two strikes (Neon Drive).** Too harsh here: a player who steers badly takes a hit every few seconds, and Neon Drive's reputation is "very hard".
- **A continuous energy bar (Beat Saber).** Plays the same as the shield, but a bar that moves in small steps is harder to read at 270x480 than three segments.

Open questions for Ryan: three segments or more; whether a wreck should roll back the level's score; whether to keep today's endless drive as a no-fail CRUISE mode on the title screen (Beat Saber's No Fail); and the star thresholds.

Ryan said to build it, so the defaults stand: three segments, a wreck rolls the score back to the start of the level, no CRUISE mode yet, and the thresholds as above. Where the build differs from the list: the progress bar sits under the level name in the middle of the HUD, since the top edge already holds the score and the pause button. The star bonus is 1,000, 2,500 or 5,000. Rows stop spawning 40 units before the gate and traffic and roadworks 60 units before it, because a slow car spawned late would still be ahead of the player at the finish. Results and wreck screens ignore taps until they are fully shown, so a steering tap cannot skip them. After playing it on the phone the same day, Ryan lowered the repair to every 3 tapes.

Sources:
- Juul, "Fear of Failing? The Many Meanings of Difficulty in Video Games" (2009): https://jesperjuul.net/text/fearoffailing/
- OutRun: https://en.wikipedia.org/wiki/Out_Run
- Neon Drive: https://www.macstories.net/reviews/game-day-neon-drive/, https://store.steampowered.com/app/433910/, https://goombastomp.com/neon-drive-drive-lightning/ (search summary)
- Thumper manual: https://thumpergame.com/manual/
- Beat Saber: https://en.wikipedia.org/wiki/Beat_Saber
- Guitar Hero: https://en.wikipedia.org/wiki/Guitar_Hero_(video_game) (search summary)
- Road Fighter: https://strategywiki.org/wiki/Road_Fighter, https://en.wikipedia.org/wiki/Road_Fighter (search summary)
- Horizon Chase: https://en.wikipedia.org/wiki/Horizon_Chase
- Race the Sun: https://en.wikipedia.org/wiki/Race_the_Sun_(video_game), https://techraptor.net/content/race-sun-relaxing-review (search summary)
- Super Hexagon: https://www.giantbomb.com/games/3030-39686/ (search summary)
- Traffic Rider: https://www.gamezebo.com/walkthroughs/traffic-rider-tips-cheats-and-strategies/ (search summary)
- Subway Surfers: https://en.wikipedia.org/wiki/Subway_Surfers, https://www.pocketgamer.com/subway-surfers-city/beginners-guide (search summary)


# Pass 9: 16-bit cars from every angle, and a tape you can see

Ryan, 2026-12-19: the garage's side views looked horrible, and the tape blended into the road or background on some themes. He asked for research on 16-bit cars from all angles and for cars that look more realistic.

## Why the side views looked bad

They were the in-game low-poly model turned 90 degrees and rendered with a long lens. From the back that model reads well (decision 2), but side on it showed everything it does not have: no wheel arches, a flat colour per face, and wheels 42 units across on a car 420 long, a tenth of its length. Real wedge supercars run about a seventh. The result was a slab sitting on top of small wheels.

## What real cars measure

- Ferrari Testarossa (1984 to 1996): length 4,485 mm, height 1,130 mm, wheelbase 2,550 mm (Wikipedia, Rosso Automobili and Conceptcarz agree). Tyre sizes conflict between sources; the most quoted pair for the later cars is 240/45 VR415 front and 280/45 VR415 rear, which works out to about 631 and 667 mm across (my arithmetic from the tyre code). So the height is about a quarter of the length, the wheels are about 0.56 to 0.59 of the height across, and the wheelbase is 0.57 of the length.
- Lamborghini Countach LP5000 QV: about 4,140 mm long, 1,070 mm high, 2,500 mm wheelbase (auto-data.net, lambocars.com; Wikipedia's 2,450 mm is the earlier cars). Height 0.26 of the length, wheelbase 0.60.
- The Lotus Esprit Turbo SE, from the dimensions screen inside Lotus Esprit Turbo Challenge itself: 178.5 in long, 96 in wheelbase, 45.3 in high, 5.8 in ground clearance.

## What 16-bit artists did

The best reference I could reach was Lotus Esprit Turbo Challenge (Magnetic Fields, Amiga, 1990), whose attract mode pages through a spec sheet with a side view of the car, shown on Super Adventures in Gaming. The sprite archives (The Spriters Resource, MobyGames) sit behind a bot check, so Top Gear's car select could not be checked. Measured off the 320x200 screen, as shares of the car's height: wheels 0.56 across, the window line at 0.72, the arch tops at 0.6, a body crease at 0.43, the sill at 0.11. The arches fit the tyres closely, and the body covers the top of each tyre. The paint is shaded in horizontal bands: a light upper flank with a bright streak, a dark crease, a darker lower flank, a near-black sill. The rims are silver with dark openings and take up about two thirds of the tyre. The glass is black with grey streaks, and a dark strip of shadow grounds the car. The same sheet shows a three-quarter rear view in flat-shaded polygons, close to what our in-game cars already are. The blog's author guesses the game's spinning car was raytraced and then painted over; that is a guess, not a documented fact.

## How car designers shade a car

Car rendering tutorials agree on the horizon line (Car Body Design's Photoshop tutorial, The Autopian's pro designer guide). The flank is a curved mirror like a soda can on its side: above a horizon line it reflects the sky and is light and cool, below it reflects the ground and is darker and warm. Surfaces facing up read lighter, facing down darker, and a reflection line across the glass tells the eye it is glass. Drawing tutorials add the rest: the darkest values go in the wheel arches, under the car and at the bottom of the tyres. A light catcher sits along the body above the arches. Rims are dished, so they are shaded the opposite way to the body. A shadow under the car and behind the wheels stops it floating. Pixel art guides say to pick one light and shade to it, to use outlines to raise contrast (Lospec's two outline articles), and to keep anti-aliasing inside the sprite (Pixel Parmesan).

## What changed (applied)

The side views are now painted in 2D by `drawSide`, from each car's spec, with the proportions above: wheels 0.56 of the roof height across, arches 13% wider than the tyre, the window line at 0.70, the sill at 0.12. The body is shaded in horizon bands with a hard dark band at 0.47 of the height, and the ends darken as they turn away. Each car has a door with its shut lines, a handle and a mirror, plus glass with a B-pillar and two streaks. The wheels have a sidewall, a dished rim in one of four 80s designs, and a brake disc and caliper behind the spokes. There is also a shadow, an underglow in the car's sill neon, and the game's dark outline. The cabin positions, colours, lights and wing come from the same spec as the 3D model, so each garage car is recognisably the one you drive. Each car also gets a side detail of its own: strakes, a NACA duct, a scoop or gill vents.

## Every other angle (proposals, not applied)

The in-game cars are the 3D models from decision 2, which Ryan approved, so they are unchanged. What the research suggests if they get another pass:
1. Bigger wheels. From behind, the tyres would show more below the body, which is where a real car's stance comes from. Real cars have wheels about 0.14 of the length across; ours are 0.10.
2. Horizon shading on the model: light the faces above the shoulder toward the sky colour and darken the ones below, instead of only by the angle to the light. The yawed frames would then show the same banding as the garage art.
3. A soft contact shadow under each traffic car, which today relies on its tail light trails to sit on the road.

## The tape

It was a see-through rectangle with a cyan glowing outline. Far off it shrank to a thin cyan frame, the same colour as the grid on Neon Dusk, Midnight Run, Ice Circuit, Nebula and several others, and the same weight as the lane dashes. A lineup of five tapes on every theme (`look` screenshots in the session, not kept) showed it vanishing on the cyan-grid themes. Every road in the game is dark and the grids and dashes are bright and saturated, so the tape now uses value rather than hue to stand out. It is a solid white shell (light on dark), a label of three 80s sunset stripes (saturated), a dark window with the reels, and the dark outline. It also has a warm halo, is drawn 13% larger (scale 1.3, `TAPE`), and swells 7% on every beat with the music's pulse, so it moves differently from everything else on the road.

Sources:
- Lotus Esprit Turbo Challenge spec sheet and dimensions screens: http://superadventuresingaming.blogspot.com/2023/07/lotus-turbo-challenge-games.html
- Ferrari Testarossa: https://en.wikipedia.org/wiki/Ferrari_Testarossa, https://rossoautomobili.com/blogs/ferrari-models/1984-ferrari-testarossa/, https://www.conceptcarz.com/s8223/ferrari-testarossa.aspx (search summaries for the tyre sizes)
- Lamborghini Countach LP5000 QV: https://www.auto-data.net/en/lamborghini-countach-lp5000-qv-455hp-3073, https://www.lambocars.com/countach-lp500-quattrovalvole-specs-performance/ (search summaries)
- Horizon line and reflections: https://www.carbodydesign.com/archive/2008/09/12-quick-rendering-photoshop-tutorial/8/, https://www.theautopian.com/our-pro-designer-teaches-you-how-to-make-your-car-sketching-even-better/ (search summaries)
- Shading a car drawing: https://www.drawingforall.net/how-to-draw-a-car-side-view/, https://design.tutsplus.com/tutorials/how-to-create-a-side-view-concept-car--psd-5001 (search summaries)
- Pixel art outlines and anti-aliasing: https://lospec.com/articles/pixel-art-outlines, https://lospec.com/articles/pixel-art-outlines-part-2-using-color, https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists (search summaries)

# Pass 10: why the music sounds cartoonish, and how it could hit hard

2026-12-19. Ryan likes the songs but finds them a bit cartoonish, and wants the music to go hard: the thing people notice about the game. This pass is research and measurement only. No song or synth has changed, and nothing will until Ryan picks a direction. Pages marked "read" I read in full; "search summary" means the point comes from search results and is less certain. Several sources are plugin vendors or tutorial sites, and they are marked as such.

## How the records were made

Drums. From 1980 on, the drum machines on these records played recordings of real drums. The Linn LM-1 (1980) held twelve 8-bit samples of acoustic drums, each tunable, and the LinnDrum followed in 1982 (Wikipedia, search summary). The TR-909 used samples for its hi-hats and cymbals; Roland's own history says engineer Atsushi Hoshiai sampled the hi-hats from his own kit (search summary). The TR-808 was analog: its hats, cymbal and cowbell filter and envelope one shared bank of six square-wave oscillators tuned to inharmonic intervals, which is where the metallic tone comes from (search summary of Wikipedia and Sound on Sound). MusicRadar calls the LinnDrum the first digital drum machine, "featuring samples of sounds rather than synth emulations" (read).

Attack Magazine's synthwave beat (2015, read) is built the same way. The kick is a sample from a cheap early-90s drum machine with a little non-linear (gated) reverb. The snare is a Sequential DrumTraks sample pitched down "for a fatter tone", then saturated. Closed hats run in 16ths with velocity changes, the open hat comes once a bar, the claps are saturated too, and a limiter sits on the drum bus. Tempo 95 to 115, no swing.

Synths. Synthwave production guides keep naming the same few things: detuned saws, chorus, a touch of tape saturation on buses, and small irregular pitch movement like tape wow (search summaries). That last one is real enough that Sequential put a control for it on a current analog synth: the Prophet-6's "Slop", oscillator tuning instability "from subtle to extreme" (Sequential product page, search summary). The huge stacked-saw sound people now associate with synthwave is later than the 80s: the supersaw came with Roland's JP-8000 in 1997, seven saws with a Detune fader and a Mix fader, and was the trance sound before synthwave took it up (Perfect Circuit, read).

The FM bell is period-correct. MusicRadar calls the DX7 "perhaps THE 80s defining sound", for its bells, chimes and electric pianos (read).

Tape. Sound on Sound puts most of what people call analogue warmth down to soft saturation in tape and other non-linear stages, and splits tape speed wobble into drift (under 0.1 Hz), wow (0.1 to 10 Hz) and flutter (10 to 100 Hz). Tape also compresses softly as it is pushed harder (search summaries; the sources disagree on which harmonics tape adds).

## What makes darksynth heavy

Pass 5 already has Wikipedia's account of darksynth turning from Miami Vice brightness toward John Carpenter and Goblin horror scores. Carpenter's own scoring was ostinato-driven: Halloween's theme repeats one figure in 5/4 accented 3, 3, 2, 2, and he called his approach a cheap but effective way to score (Berklee and an academic paper, search summary). Repetition carries the menace, not the harmony.

From interviews (search summaries): Perturbator works mostly in software, emulations of the OB-X and CS-80 shaped to taste, and for Lustful Sacraments had to unlearn stacking too many layers. Bandcamp described his New Model EP as bass "drowned in distortion" over tight, fast beats. Carpenter Brut starts every track with a drum track and a synth loop in Ableton, mostly with Arturia and Korg plugins.

The production guides for the style (LoudFoundry and a fan site, both weak sources) agree on distorted, sustained bass (reese or FM basses through saturators), Linn, DMX, 808 or 909 kits with big gated snares, tom fills and impact hits, bass and pads sidechained to the kick, and an arrangement that goes intro, motif, escalation, a heavier drop, breakdown.

The reese bass is two or more detuned saws in unison, often with chorus. It is named after Kevin Saunderson's 1988 record as Reese, "Just Want Another Chance" (Native Instruments, Splice and LANDR, search summary).

Distortion and chords: a distorted chord creates new tones at the sums and differences of its notes. For a root and fifth those land consonant; thirds turn rough. That is why distorted guitars play power chords, and Pete Townshend is quoted avoiding thirds in loud chords for this reason (Lilja's paper on heavy metal harmony and guitar sites, search summary). A distorted synth riff should play roots, fifths and octaves.

## Harmony and melody

Motifkit's synthwave chord guide (a vendor page, read) argues the genre keeps plain minor triads and gets its colour from one borrowed chord: Dorian's major IV (hopeful), harmonic minor's major V (the chase), or Phrygian's flat II (menace). Its point that a minor v cruises and a major V chases is the same leading-tone pull pass 5 and pass 7 used. It also says the genre's density comes from the arrangement and the sounds (a wide detuned pad, an eighth-note bass, a gated snare), not from chord extensions, and suggests a sus2 rather than a seventh when a chord needs more.

## Phone speakers

Ryan hears the game on his Pixel's speaker, so this matters more than any mix advice written for studio monitors.

- Jie Yang (Tencent, on Audiokinetic's blog, 2019, read) measured four phones. The Android phones' output starts rising from about 220 Hz and rolls off from 1 kHz upward; the most sensitive points were 220, 500, 1k, 2.5k and 3.5k Hz. Content mastered louder than about -12 LKFS did not play louder, because every phone runs an automatic gain control that acts as a compressor and limiter, and he found -16 LKFS near the practical maximum. Above that, "only sharper sounds can be perceived as louder".
- A speaker patent puts it more bluntly: small portable devices cannot produce significant output below about 250 Hz (search summary).
- The ear fills in a missing fundamental from its harmonics, which is how bass enhancers for small speakers work: they generate harmonics of the bass with a non-linear stage, since the speaker can play those (several patents, search summary).

## What Web Audio costs

- At 48 kHz the audio thread has about 3 ms for each 128-sample block, for every node and worklet (Mozilla Hacks, search summary).
- Hongchan Choi, who leads Chrome's Web Audio team, warns that creating too many nodes at once puts pressure on the renderer, since nodes are garbage-collected objects (W3C workshop talk, read).
- MDN (read): an AudioBufferSourceNode plays once, but these nodes "are very inexpensive to create" and the buffer can be reused for every play. An OfflineAudioContext renders a graph "as fast as it can" into a buffer instead of to the speakers.

Put together: a sound that is the same every time, like a drum hit, can be built once at load with as much processing as it needs, then played for the price of one node per hit.

## What our music does now

From the code (`Music` in index.html):

| Part | How it is made |
|---|---|
| Kick | a sine falling from 170 to 48 Hz in 120 ms with a 0.38 s decay, plus 12 ms of white noise above 2.5 kHz for the click |
| Snare | white noise through a 700 Hz highpass and a 1.9 kHz bandpass, plus a triangle wave falling from 190 to 150 Hz, into the gated room |
| Hats, crash | white noise above 6.5 kHz (hats) or 4.5 kHz (crash) |
| Toms | sine sweeps |
| Bass | a saw and a square 10 cents apart through a resonant lowpass that opens on the note and closes to 150 Hz within 160 ms |
| Pads | two saws per chord tone, 18 cents apart, through the stereo chorus |
| Leads | two oscillators 14 cents apart through a fixed lowpass (the brass patch opens it on each note); 37 songs saw, 26 square, 3 triangle, 1 sine; 12 distorted |
| Hooks | 29 songs on the two-operator FM bell, 22 on the pluck, 16 on the stab |
| Saturation | only the 12 distorted leads; the master has a gentle compressor (-16 dB, 3.5:1) |

Every note is exactly in tune and every hit identical. The timing is dead on the grid, which is normal for the genre (Attack's beat has no swing either).

The chorus melodies are not busy: the median is 3.6 notes a bar (2.2 to 5.2 across the 67 songs). Hooks are busier, median 5.5 notes a bar and up to 13 in OVERCLOCK's 16th-note figure. I had guessed busy melodies were part of the problem; the count says they are not.

Measured on three songs rendered with every combo layer on (SUNSET STRIP, DEADLOCK, TOTALITY; first chorus, bars 13 to 20). The phone is approximated as a 4th-order highpass at 220 Hz and a lowpass at 10 kHz, which is cruder than any real speaker:

| | SUNSET STRIP | DEADLOCK | TOTALITY |
|---|---|---|---|
| Share of chorus power below 220 Hz | 72% | 59% | 59% |
| Chorus level, full range | -18.0 dB | -17.6 dB | -17.4 dB |
| Chorus level through the phone filter | -22.5 dB | -21.1 dB | -20.4 dB |

The beat, averaged over every beat of SUNSET STRIP's chorus in 10 ms steps: at full range the kick rises about 11 dB above the rest of the mix and takes around 60 ms to fall back. Through the phone filter it is a 10 to 20 ms tick about 4 dB above the mix, and the next 100 ms sit 2 to 3 dB below the level between beats, because the sidechain dip under every kick outlasts what is left of the kick. On a phone the beat lands as a tick followed by a hole.

## Why it sounds cartoonish

My reading, in order of how much I think each one matters. None of this has been tested by ear.

1. The drums are a sound chip's drums. The NES had two pulse channels, a triangle and a noise channel (Wikipedia and NESdev, search summary), and 8-bit consoles made percussion from noise bursts and pitch sweeps. That is exactly how our snare, hats and kick are built. The records the genre copies used recordings of drums, pitched, saturated and gated. On a phone it gets worse: the snare's 150 to 190 Hz body and the kick's body are below what the speaker plays, so what is left is hiss and a click.
2. Close to half the tunes are played on chip waveforms. 30 of the 67 leads are square, triangle or sine, the NES palette, and 29 songs hand the verse hook to a two-operator FM bell with a pure sine carrier, a music-box version of the DX7 sound. With no drift, every note comes out identical, which is the perfect, toy-like sound of a chip.
3. Nothing is driven. Clean oscillators go into a clean bus. Everything the research describes runs through something non-linear: tape, consoles, pedals on darksynth bass. Saturation is also what would make the bass audible on a phone.
4. On the phone the weight disappears. 59 to 72% of the chorus power is below 220 Hz, the bass filter closes to 150 Hz before the harmonics that could stand in for it get much time, and the beat lands as a dip. What survives on a phone speaker is the chip-like layer: square leads, bells and noise.

Probably not the cause: the tempos (124 to 140 in the choruses that need drive, the range pass 6 found), the form, the chord choices (mostly the genre's staples) and the melodies.

## Proposals (none applied)

Ranked by how much I expect each to help against what it costs.

1. A new drum kit, built at load. Render each drum once in an OfflineAudioContext and play it from the buffer. The kick gets a pitched body, a mid-range knock and a click, soft-clipped so it has harmonics between about 100 Hz and 1 kHz for phones. The snare gets a tuned body, shaped noise, saturation and the gated room baked in, with a clap layer. The hats and crash get the 808's six square waves at inharmonic ratios mixed with noise, instead of plain noise. Accents use a second, harder buffer rather than only more gain. Each hit becomes one source node and one gain, fewer nodes than now (today's kick makes seven, the snare eight). The cost moves to load time; how long the rendering takes on the Pixel needs measuring. A heavier variant of the kit could go with the dark songs.
2. Drive and glue. One saturation stage and a parallel compressor on a drum bus, a tape-like soft clip on the synth bus, and a limiter on the master. A handful of nodes that never change, so the cost is fixed.
3. Bass that survives a phone. Two layers: a clean sub for headphones, and a driven mid layer (detuned saws, a reese for the dark songs) that keeps harmonics from about 150 Hz to 2 kHz, so a phone can imply the low notes. The sidechain dip gets shallower and starts after the kick's attack, or leaves the bass's mid layer alone, so the kick lands before the dip. The beat-profile measurement above becomes the test: through the phone filter, the kick should stand clearly above the mix with no hole after it.
4. Leads and hooks. Unison saws (three to five per note, random start phase, a few cents of random detune per note) with a filter envelope and glide, through the saturation and the echo. The square leads become pulse waves with slow pulse-width movement or saw stacks. Triangle and sine leads stay only where softness is the point. Bells stay as colour, layered over a pluck in the dreamier songs, and leave the lead role in the hard ones. Leads play one note at a time and about four notes a bar, so three more oscillators per note is affordable.
5. Analog drift. A few cents of random detune and a few percent of random filter cutoff per note, random oscillator phase, and a slow wander on the pads. No extra nodes.
6. Arrangement accents for the hard songs. Half a bar of silence, or kick only, before a chorus; an impact on the chorus downbeat; a bass octave and an extra layer in the final chorus; a half-time drop as a variation.
7. Writing, only if Ryan wants notes changed. Ostinato bass riffs in the dark pools, Carpenter-style; a pedal bass under moving chords; power-chord riffs for the distorted voices; plain triads instead of sevenths in the hard songs. The melodies can stay; the busiest hooks could thin out.

## Open choices for Ryan

- Direction. All darksynth; or every song gets the new drums, bass, drive and leads, with the dark themes going full darksynth and the bright ones staying outrun but harder; or fix the sound only, with no change of style. I would pick the middle one: the game's themes run from sunny beaches to blood moons, and one style for all 25 would flatten that.
- Notes. Keep the 64 songs' notes and change only the sounds first, or rewrite some. I would change the sounds first, since that is where the problems are and Ryan likes the songs, then decide on rewrites after hearing them.
- CPU on the Pixel. Pre-rendered drums take nodes away, unison leads add some. Count the nodes a second and time the offline render before and after, then check on the phone.
- A demo first. A short before-and-after render of one bright and one dark song with proposals 1 to 3, before touching all 67.

## The demo (2026-12-19)

Ryan asked for a before-and-after of one bright song and one dark one with proposals 1 to 3. It was built in a copy of the page (tests/shots/demo/index.html, made by tests/shots/demo/build.py from index.html; not committed), rendered at 44.1 kHz with `music.cjs`, and cut to bars 9 to 20 (the end of the verse and the first chorus). Each clip was set to -18 LUFS (K-weighted, ungated), so neither wins by being louder. The game's music is unchanged.

What the demo changes:

- Drums synthesized once into buffers (24 ms for both kits in desktop Chrome at 22.05 kHz), played with one source and one gain per hit. Kick: a sine falling from about 270 to 50 Hz (the fall is the knock) with a 3 ms click, soft-clipped, the decay applied after the clip so the clip does not hold the tail up. Snare: two head modes at 178 and 292 Hz (160 and 268 in the heavy kit) under filtered noise, clipped. Hats and crash from the 808's six square waves plus noise. The heavy kit, for songs with a distorted lead, is driven harder with longer decays.
- A drum bus with parallel compression and a tape stage; tape stages on the synth bus and the music bus (gain into a tanh curve and back down, so quiet signals pass at unity and peaks compress); a limiter after the master compressor.
- Bass in two layers: a sine sub, and detuned saws (three, a reese, in the dark songs) driven and highpassed at 150 Hz. The sidechain dip waits 10 ms after the kick and only goes to 0.5 (it went to 0.3 at once).

First attempt: the clipped kick held its tail up, and 76 to 80% of the chorus power ended up below 120 Hz. Muting parts showed the kick alone was louder than the whole band. Applying the decay after the clip, and halving the kick, fixed it.

Measured, first chorus (the phone filter as above):

| | SUNSET STRIP now | demo | BLACKOUT now | demo |
|---|---|---|---|---|
| Chorus level, full range | -18.0 dB | -16.9 dB | -17.4 dB | -15.4 dB |
| Through the phone filter | -22.5 dB | -20.4 dB | -21.0 dB | -18.9 dB |
| Power below 120 Hz | 32% | 35% | 25% | 40% |
| Peak at -18 LUFS | -5.3 dBFS | -8.8 dBFS | -5.9 dBFS | -9.9 dBFS |
| Audio nodes made per second | 98 | 111 | 109 | 131 |

SUNSET STRIP's beat through the phone filter: the kick now stands about 6 dB above the mix and the 100 ms after it stays near the level between beats; before, it was 4 dB and then a dip 3 dB below. At equal loudness the demo's peaks are 3.5 to 4 dB lower: it is denser, which reads as harder but can cost punch. The node count went up because the new bass makes about ten nodes a note; the drums went down. A real version would play the bass as one held voice, since it is monophonic, which brings its per-note cost near zero.

The clips are in tests/shots/listen/demo/, numbered now, demo, now, demo. How they sound is Ryan's call; none of the above says whether they are better.

## Second demo: the retro layer (2026-12-19)

Ryan on the first demo: better, but still not quite right, and he asked what is missing to make it feel more retro. The first demo changed the weight (drums, drive, bass) and left everything that makes a record sound old untouched. What 80s gear did to a sound, and what our music does instead:

- Synths wobbled. Analog oscillators drift, and the BBD chorus in Roland's Juno-60 put a slow wobble on everything played through it: buttons I and II, slow rates of about 0.4 and 0.6 Hz (Wikipedia, search summary), "a gentle shimmer" and "a deeper, wider effect" in Roland's words for its software copy (search summary), built on MN3009 bucket-brigade chips with delays of 0.64 to 12.8 ms (an Eventide forum reply citing the datasheet, search summary). The Juno's pads came from pulse-width modulation, which Sound on Sound calls vital for lush string pads (search summary). Our oscillators start every note exactly in tune and only the pads go through a chorus.
- Drums were low-resolution recordings. The LM-1 held twelve 8-bit samples at about 28 kHz by its brochure, 27 to 28 kHz by other counts, and the LinnDrum raised that to 35 kHz (museum record, Sequencer.de and Guitar Center, search summaries). Ours are full resolution.
- Reverb was band-limited. The Lexicon 224 (1978) ran at about 20 kHz, so nothing in its tail went above about 10 kHz, and the 224X moved to 34.5 kHz; Tape Op says its bandwidth and dynamic range limits were part of its sound (search summaries). Real rooms lose their top end first as they decay. Our hall is white noise that stays bright to the end.
- Everything went to tape. Tape wobbles in speed: wow, about one or two cycles a second, and faster flutter. The best cassette decks manage about 0.08% and professional machines about 0.03% (Wikipedia, search summary). Tape and the converters of the time also rolled off the top. Our mix is perfectly steady and full bandwidth.

What retro.html adds to the first demo (tests/shots/demo/retro.py builds it from the first demo; not committed):

- Wow on the whole mix: a 6 ms delay whose time is swung by two slow sines (0.55 and 0.23 Hz, 0.18% of pitch at peak together) and a 6.5 Hz flutter of 0.03%. That is a worn cassette rather than a good deck, though the decks' figures are a weighted average and these are peaks, so they do not compare exactly. The whole mix moves together, so nothing goes out of tune with anything else.
- The top of the whole mix rolled off with a gentle 11 kHz lowpass.
- Drift: every oscillator starts each note up to 4 cents off, a different amount every time (no extra nodes).
- A Juno-style chorus for the arp, bell, stab and pluck: half dry, plus two copies 4.5 ms late, swung 1.8 ms either way by a 0.5 Hz triangle in opposite directions, one each side (about 6 cents of pitch swing). Pads keep their own chorus.
- Drums crushed to 8 bits at 28 kHz when the kit is built, mu-law companded so quiet tails keep some detail (that is my choice; I found no source saying the LM-1 companded), then a 12 kHz output filter.
- A 3 s hall that darkens as it decays, the noise lowpassed from 8 kHz down to 1.2 kHz over the tail, scaled to the old tail's energy. Snare and clap get about three times the hall send they had (0.08 to 0.22 and 0.05 to 0.14), for the big wet 80s snare.

Measured, first chorus:

| | SUNSET STRIP demo | retro | BLACKOUT demo | retro |
|---|---|---|---|---|
| Chorus level, full range | -16.9 dB | -16.9 dB | -15.4 dB | -15.4 dB |
| Share of power above 6 kHz | 7% | 3% | 5% | 3% |
| Side over mid (stereo width) | -12.2 dB | -11.9 dB | -13.4 dB | -13.2 dB |
| Audio nodes made per second | 111 | 112 | 131 | 131 |

The kit takes 30 ms to build instead of 24. The width hardly moved, and checking why turned up something else: the voices on the new chorus sit low in the mix. Muting the chorus bus takes only 1 dB off the verse's 500 Hz to 2 kHz band, and boosting it 12 dB adds 8 dB, so the hook and the arpeggio are about 8 dB under the pads, bass and lead there. On the records the arpeggio and hook are often the thing you hear first. That level, the pulse-width pads and the lead sounds (proposal 4) are the obvious next things to try; none of them are in this demo.

Clips 5 and 6 in tests/shots/listen/demo/ are SUNSET STRIP and BLACKOUT with the retro layer, at the same -18 LUFS as clips 1 to 4. The page itself plays at /tests/shots/demo/retro.html through serve.py.

Ryan heard it the same day: "i like it way better now", and on his phone it sounded better too. Both demos went into the game for all 67 songs, notes unchanged. Rendered from the game at 22.05 kHz, every song passes `tests/music.cjs`, the first choruses sit between -17.6 and -15.3 dB with peaks at the limiter (0.53 to 0.54), and `tests/firefox.cjs` passes. The hooks and arpeggios are still about 8 dB down; raising them is the first thing to try if the mix needs another pass.

Sources:
- https://www.attackmagazine.com/technique/beat-dissected/synthwave-drums/ (read)
- https://www.musicradar.com/how-to/6-ways-to-recreate-the-sound-of-80s-synth-pop (read)
- https://www.perfectcircuit.com/signal/super-saw-history (read)
- https://www.audiokinetic.com/en/community/blog/loudness-and-frequency-response-on-popular-smart-phones/ (read)
- https://motifkit.com/synthwave-vaporwave-chord-progressions/ (read)
- https://www.w3.org/2021/03/media-production-workshop/talks/hongchan-choi-building-audio-apps.html (read)
- https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode (read)
- https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext (read)
- https://en.wikipedia.org/wiki/Linn_LM-1, https://en.wikipedia.org/wiki/LinnDrum, https://www.roland.com/uk/promos/roland_tr-909/, https://www.soundonsound.com/techniques/practical-cymbal-synthesis, https://docs.cherryaudio.com/misfit-audio/transistor-808-hats (drum machines, search summaries)
- https://sequential.com/modern-analog/prophet-6/, https://synthtopia.com/content/2021/01/05/sequential-bringing-mpe-vintage-sound-to-prophet-6-ob-6 (Slop)
- https://www.soundonsound.com/techniques/analogue-warmth, https://www.sageaudio.com/articles/tape-emulation (tape)
- https://online.berklee.edu/takenote/the-halloween-theme-what-makes-the-music-so-scary/ (Carpenter)
- https://www.vice.com/en/article/riding-the-cyber-doom-synthwave-with-perturbator/, https://www.loudersound.com/features/perturbator-interview-lustful-sacraments-james-kent, https://daily.bandcamp.com/2017/09/05/perturbator-new-model-interview/ (Perturbator)
- https://metalinsider.net/interviews/interview-carpenter-brut-talks-new-album-leather-terror, https://equipboard.com/pros/carpenter-brut (Carpenter Brut)
- https://loudfoundry.com/products/darksynth-construction-kits, https://vhspantyriot.com/darksynth/ (darksynth guides, weak)
- https://www.native-instruments.com/blogs/blog/reese-bass, https://splice.com/blog/reese-bass-history/ (reese bass)
- https://iipc.utu.fi/MHM/Lilja2.pdf, https://www.musictheoryforguitar.com/distortion-complex-chords (distortion and chords)
- https://en.wikipedia.org/wiki/Ricoh_2A03, https://www.nesdev.org/wiki/APU_basics (NES sound)
- https://hacks.mozilla.org/2020/05/high-performance-web-audio-with-audioworklet-in-firefox/ (the 3 ms budget)
- https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9596530 (small speakers below 250 Hz), https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8625813 (psychoacoustic bass)
- https://en.wikipedia.org/wiki/Roland_Juno-60, https://www.roland.com/us/products/rc_juno-60_chorus/, https://www.eventideaudio.com/?p=154476 (Juno chorus, search summaries)
- https://support.roland.com/hc/en-us/articles/201955179-Juno-60-Technical-Specifications, https://www.soundonsound.com/techniques/synthesizing-strings-pwm-string-sounds (pulse-width modulation, search summaries)
- https://nmc.emuseum.com/objects/272/linn-lm1-drum-computer, https://www.sequencer.de/syns/linn/LM1.html, https://www.guitarcenter.com/riffs/gear-tips/keyboards--midi/linndrum-drum-machine-revisited (LM-1 and LinnDrum sample rates, search summaries)
- https://vintagedigital.com.au/?p=143805, https://tapeop.com/reviews/gear/85/lexicon-224-digital-reverb-plug-in (Lexicon 224, search summaries)
- https://en.wikipedia.org/wiki/Wow_and_flutter_measurement, https://en.wikipedia.org/wiki/Wow_(recording) (wow and flutter, search summaries)

# Pass 11: 16-bit detail across the game, the trucks, the car rears and a DeLorean

2026-12-19. Ryan asked for deep research on all the visuals and 16-bit graphics so that everything has good detail. Specifically: redo the backs of the cars (the garage side views were redone in pass 9, the rears never were), give the trucks the same care, and add a DeLorean as a playable car only, never as traffic. "Read" means I read the page; "search summary" means the point comes from search results and is less certain. The sprite archive I wanted for real 16-bit truck and car sprites (The Spriters Resource) sits behind a bot check, which I did not try to get past. So this pass has no first-hand look at how OutRun or its rivals drew their trucks, and I make no claims about that.

## What 16-bit art did with few colours

Colour count is not what we lack. The Mega Drive picked from 512 colours (9-bit RGB) in four palettes of 16, one of them transparent, so 61 at once at most, and most games showed 40 to 60 (Sega Retro and gendev forum, search summaries). The SNES had 15-bit colour, 32,768 in theory and about 256 in practice (Wikipedia's list of console palettes, search summary). `pixelize` snaps each channel to 16 levels, so we have 4,096 colours and no per-sprite limit, which is more than either console allowed.

What the artists did with their few colours is where we fall short:

- Ramps that shift hue. Slynyrd's first pixelblog says beginners overlook hue shifting and end up with straight ramps that only change brightness and saturation; shadows lean toward cool hues and lights toward warm ones, and harder surfaces take more shift than soft ones (Slynyrd, gamedev.net, a Pixel Joint thread; search summaries). `renderCar` shades every face by multiplying its base colour (`k = 0.42 + 0.8 * lit`): a straight ramp, the same hue darker.
- Contrast between parts, which matters more the smaller the sprite: forum advice is that the smaller you go, the harder it is to separate parts, and outlines exist to separate an object from what is behind it (Lospec's outline articles, search summary). Sel-out, an outline in a darker shade of the colour it borders rather than one fixed colour, conveys form as well as edge (Pixel Parmesan, search summary). Our hazards have a one-pixel outline in one dark colour (pass 2, proposal 1).
- Speed cues on the road. Pseudo-3D racers paint the road in alternating light and dark bands and red and white rumble strips along its edges, and those bands sweeping toward the camera are what reads as speed (Lou's Pseudo 3D Page, Code Incomplete, Lexaloffle's Pico-8 tutorial; search summaries). Our road has the neon grid and lane dashes instead. The grid does the same job, but there is no kerb.
- OutRun's board drew 128 hardware-scaled sprites a frame, and its traffic included a generic truck (Sega Retro and The Register, search summaries).

## What our visuals look like now

From the playtest's own sheets (`car-sprites.png`, `8-hazards.png`, `4-themes.png`, `scenery.png`, `garage-cars.png`, `1-garage.png`), looked at for this pass:

| Part | Verdict |
|---|---|
| Car rears (player and traffic) | The weakest thing on screen, and the player's car fills the bottom of it. Each is a flat slab of body colour with one dark light panel, a blank plate and two dots for pipes. The tyres sit under the sill, where the camera barely sees them, and are as dark as the road, so the car looks like it floats. No bumper, no shine, no glass highlight, no light lens detail. |
| Trucks | A plain box. The doors are a seam and four lines, the wheels are lost under the trailer, and nothing says semi: no door frame, hinges, mud flaps, light clusters, stacks or mirrors. Both trucks are the same shape. |
| Garage side views | Good since pass 9. |
| Palms, cacti, pines, bushes | Good since passes 2 and 3; the pines' snow reads well. |
| Sky, orbs, mountains, city | Good. The city's lit windows and the striped sun hold up at every theme. |
| Road | Grid, neon edges and dashes. Reads as speed, but there is no kerb or rumble strip. |
| Cones, barriers, boards, tape | Fine at their size, with the outline. |
| HUD, title, garage panels | Fine. |

So the cars and trucks are the gap: everything else on screen has had a pass with this level of attention.

## Real trucks seen from behind

- Dry van doors: two swing doors on six to ten hinges, with two to four lock rods whose cams turn into keepers on the frame (Wikipedia's Lockrod article, a Heavy Duty Trucking column; search summaries). A shipping container has four rods, two per door, each with a cam at top and bottom (a container vendor's glossary, search summary).
- Lights (US rules): at least two red tail lamps as far apart as practicable; three red identification lamps in a row at the top centre on vehicles 80 in (2,032 mm) wide or more; clearance lamps at the upper corners; stop, turn, backup and plate lamps and reflex reflectors (49 CFR 393.11, in a Texas DPS illustration; search summary).
- A rear impact guard on most trailers over 10,000 lb (FMVSS 223 and 224, search summary).
- Tankers for gasoline are elliptical in section, not round, with a bolt-on aluminium ladder at the back, a DOT bumper often with a polished overlay, hose tubes along the sides and a walkway on top (Fire Engineering and tank builders' spec sheets, search summaries).
- Reefers carry their refrigeration unit on the front wall, with the evaporator through an opening in it; there are small vent doors in the nose and in one rear door (Thermo King and Heavy Duty Trucking, search summaries).
- 80s cabs: the Peterbilt 359 was built from 1967 to 1987, and its chrome stacks are 102 to 108 in long; the big flat West Coast mirrors stick out well past the cab (parts retailers, search summaries). That the mirrors and stack tops show past a trailer from behind is my reading of the geometry, not something a source says.

## The DeLorean

From Wikipedia's DMC DeLorean article (read): styled by Giorgetto Giugiaro at Italdesign, from his 1970 Porsche Tapiro; panels of brushed SAE 304 stainless steel, left unpainted; gull-wing doors with small cutout windows and red and amber lights on their edges; rear engine; 4,267 mm long, 1,988 mm wide (I suspect that includes the mirrors), 1,140 mm high, wheelbase 2,413 mm. From a 1983 car photographed from the rear left (Wikimedia Commons, on that article): five wide louvres over the rear glass with two engine grilles at their foot; each tail light a grid of red cells in black with amber cells at the outer end and a white reverse strip inboard; the plate between them; a deep black bumper wrapping the rear with the name across it; the exhaust under it; a black rub strip along the side at the crease; a slatted vent behind the side window; slotted alloy wheels on tall tyres. The DeLorean name and the DMC badge are trademarks, so the game's version has its own name and no lettering.

## Plan, applied in this pass

1. Car rears, for every car including traffic: a bumper with a lit top edge, a lighter upper tail and darker lower tail (the horizon line of pass 9, on the back), tail lights with a dark housing, lens cells, a hot core, a glint along the top, amber indicators outboard and white reverse lamps inboard, a plate with characters and a plate light, a badge strip, exhaust tips with a chrome ring and a dark bore, a valance with fins, tyres with a visible tread face and a lit edge, a glint across the rear glass, and a darker contact shadow under each tyre.
2. Trucks in four kinds: a dry van in two liveries, a reefer, a tanker and a container on a skeleton chassis. Doors with frames, hinges, lock rods with handles and cams, three ID lamps and corner clearance lamps, tail clusters, reflectors, a rear guard, mud flaps behind dual wheels, side ribs and rails, and the cab's mirrors and chrome stacks showing past the trailer. The same size and lanes as before, so spawning and `tests/traps.cjs` are unchanged.
3. A DeLorean-style car, playable only: brushed stainless body, black lower body and bumpers, louvred rear glass, a gridded tail light panel, slotted wheels, and in the garage a gull-wing door line, the quarter vent and the rub strip.

Proposals not applied (for Ryan): hue-shifted ramps in `renderCar` (shadows toward the theme's cool colour, lights toward warm), and rumble strips along the road edges in each theme's colours.

## What was built, and what building it showed

All three went in the same day, looked at in the playtest's `car-rears.png`, `car-sprites.png`, `garage-cars.png` and `8-hazards.png`, and in close-ups of trucks beside and ahead of the car with STAINLESS driving.

- The first pass of the lamps lost their glow. Each cell glowed on its own and the cells were small, so after `pixelize` they read as flat red tiles, and the white reversing lamps beside the white plate made a row of white blocks. The red cells got wider, the reversing lamps went grey (an unlit clear lens) and every red lamp is now drawn a second time in one path, added with a wide halo. That brought the warmth back.
- A shadow blur per lamp cell made a car's fifteen frames take 217 ms in desktop Chrome. One blur over one path takes 32 ms, less than the 40 ms the old cars took.
- At the car camera's offset (1.3 times 90) a truck's side shows as a sliver, because the trailer is so much wider than a car. Trucks now use 2.2 times, close to the real offset of the next lane, so the side, the duals and the mirrors show.
- From any camera in the game the reefer's refrigeration unit is hidden behind the trailer, so it was left out. The reefer reads through its white sides, the stainless rear frame and kick plates, and the vent door.
- The fifteen truck frames take about 130 ms in desktop Chrome and 22 MB of canvas, so they are made when the first level with trucks starts, behind its fade, not at boot.
- `tests/traps.cjs` over 30 minutes: no hazard in an arrow's lane, nothing unavoidable at 1.5 units, 8 tight spots at 3 units (the usual 5 to 13).

Container doors: a container builder's guide says doors usually have two to five horizontal corrugations, most often three, and the sides vertical ones (search summary), which is how the `box` trailer is drawn. Source: https://www.discovercontainers.com/?p=8586, https://www.scribd.com/document/45701226/ISO-Container-Specifications.

Sources:
- https://www.segaretro.org/CRAM_dots, https://gendev.spritesmind.net/forum/viewtopic.php?p=10321, https://en.wikipedia.org/wiki/List_of_video_game_console_palettes (console palettes, search summaries)
- https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes, https://gamedev.net/tutorials/visual-arts/color-palettes-r4964, https://pixeljoint.com/forum/forum_posts.asp?TID=15138 (hue shifting, search summaries)
- https://lospec.com/articles/pixel-art-outlines, https://lospec.com/articles/pixel-art-outlines-part-2-using-color, https://pixelparmesan.com/anti-aliasing-fundamentals-for-pixel-artists (outlines and sel-out, search summaries)
- https://www.extentofthejam.com/pseudo/, https://codeincomplete.com/articles/javascript-racer-v1-straight, https://www.lexaloffle.com/bbs/?tid=35767 (road bands and rumble strips, search summaries)
- https://segaretro.org/Sega_OutRun, https://www.theregister.com/2013/12/18/antique_code_show_sega_out_run/, https://en.wikipedia.org/wiki/Out_Run (OutRun hardware and traffic, search summaries)
- https://en.wikipedia.org/wiki/Lockrod, https://www.truckinginfo.com/160119/thoughts-from-staring-at-semis-rear-doors, https://hz-containers.com/en/glossary/door-locking-mechanism-door-keeper-cam-keeper/ (doors and lock rods, search summaries)
- https://www.dps.texas.gov/rsd/vi/publications/rules/safety_manual/ch4Annex3.pdf, https://www.law.cornell.edu/cfr/text/49/393.86, https://www.law.cornell.edu/cfr/text/49/571.224 (lights and the rear guard, search summaries)
- https://fireengineering.com/firefighting/gasoline-tanker-emergencies-part-1, https://trailerimages.haletrailer.com/inv/docs/trailer/A037147-1.pdf, https://www.mactrailer.com/liquid-tank-trailers/406-aluminum-tank-trailers (tankers, search summaries)
- https://www.emea-user-manuals.thermoking.com/etech-emea-public/thermoking-emea/Minneapolis%20-%20Trailer/Literature/Operation%20or%20Owners/0005641713.xml/$/0005370512, https://www.truckinginfo.com/articles/baby-its-cold-inside-specing-reefer-trailers (reefers, search summaries)
- https://www.4statetrucks.com/peterbilt-359-exhaust/, https://www.4statetrucks.com/blog/west-coast-mirrors/ (stacks and mirrors, search summaries)
- https://en.wikipedia.org/wiki/DMC_DeLorean (read), https://commons.wikimedia.org/wiki/File:1983_DMC_De_Lorean,_rear_left,_09-07-2024.jpg and https://commons.wikimedia.org/wiki/File:Delorean_DMC-12_side.jpg (looked at)

# Pass 12: scenery, the road, the hazards, and one way of shading

2026-12-19. Ryan asked whether the trees, cacti, mountains, buildings and sky bodies had ever been checked against other 16-bit art. Apart from the mountains and palms in pass 2 they had not: pass 11 rated the rest "good" from our own screenshots only. He then asked for the road and the traffic obstacles to be looked at too, for all of it to be researched and remade with better detail ("this is 16bit so we can make them look so much better"), and for the shading of everything to be done right. "Read" means I read the page; "search summary" means the point comes from search results and is less certain. The Spriters Resource and exotica.org.uk sit behind bot checks, which I did not try to get past, so there is still no first-hand look at OutRun's own sprites here. Slynyrd's pixelblog on rocks gave a 404.

## One way of shading

Pixel artists build a ramp by shifting hue as well as brightness: shadows lean cool, lights lean warm, and a ramp that only darkens goes grey and flat (Slynyrd pixelblog 1, search summary; pass 11 cites the same). Two more rules came up in every shading guide I found: pick one light direction before shading anything, and do not pillow shade, which is shading each shape from its outline inward whatever the light (OpenGameArt's shading chapter and Adobe's pixel art guide, search summaries). Pixel Grimoire adds that lone pixels of a colour read as noise (search summary).

Our light is unusual: the sun or moon sits low behind the city in the middle of the screen, so the scene is backlit. I took that as the one light for everything:

- faces turned toward the middle of the screen, and top edges, catch the sun's colour as a warm rim;
- faces turned toward the camera stand in a cool shade;
- tops take the sky;
- far things are lighter and nearer the sky colour (as pass 2 already did for the mountains).

`hue(col, t)` builds such a ramp from any colour: below 0 it darkens and pulls toward a cool violet (or a theme's own upper sky colour), above 0 it lightens and pulls toward a warm key. `renderCar` got the same treatment as `rgbHS`: a face turned from the light now goes cooler as well as darker, and one turned to it a little warmer. Glass and the stainless car's metal keep their own shading.

## Cities

Slynyrd's pixelblog 14 (read): cities read best in a 3/4 view with the light from one side, so each building shows two faces in strong contrast; build the architecture from simple boxes; repeat buildings with small changes rather than inventing each one; a skyline is either dense and overlapping or a few landmark towers over a blocky mass; one colour scheme makes the whole thing read as one place; clouds soften the hard edges. A drawing tutorial adds that nearer buildings have bigger windows and that rows further back go darker or lighter with distance (Concepts app, search summary).

Our skyline was one row of flat boxes, the same generator in every theme, like a bar chart. It is now three rows. The back row keeps the old heights, so it still covers the sun the same way. Each tower shows its front and the side facing the middle of the screen, and the side is lit warm while the front is in cool shade. Fronts get lighter toward the top, where the sky reaches them, and pick up the horizon glow at the foot. A rim of light runs along each roof and along the corner toward the light. There are five roof types: flat with plant on it, setbacks, a spire with a beacon, a slanted crown and a pyramid cap. Lit windows come in runs along a floor, the way an office is lit, and unlit ones catch a little sky. The nearer rows carry vertical neon signs and rooftop billboards. The left half is drawn left to right and the right half right to left, so a tower nearer the middle hides the side of the one beside it.

## Sun, moon and planets

Slynyrd's pixelblog 12 (read, and its examples looked at): a moon is shaded from its lightest colour to its darkest when the light comes from behind the viewer, a planet from its darkest to its lightest, the moon gets a cratered texture and a terminator, a gas giant gets swirling bands, and four or five colours a ramp is enough. On the Aseprite forum, artists draw a crater as a ring with soft light on one side and vary the crater rims so they do not look stamped (search summary).

- The moon was a gradient disc with five faint circles. It now has darker maria as irregular blobs and 26 craters drawn the way a low sun shows them: the inner wall nearest the light in shadow, the far inner wall lit and the outer rim lit on the light side. A soft terminator runs into a cool shadow on the lower right, and the lit limb carries a bright rim.
- The ringed planet's bands were straight stripes across a disc. They now curve with the sphere (each is the near half of a circle of latitude at the ring's tilt). It also has a terminator, the near ring's shadow across its face, a ring of six bands with a dark gap, and a rim light.
- The eclipse got 30 finer streamers in two lengths, a brighter inner corona, five red prominences on the limb and a disc faintly lit by earthshine rather than flat black.
- The sun keeps its stripes; its top is hotter and the top limb has a bright rim.

## Plants

Slynyrd's pixelblog 15 (read): embrace abstraction; draw foliage as clusters with highlights rather than leaf by leaf; repeat a few cluster shapes, because too much variety turns into noise.

A saguaro has 12 to 30 ribs with spines along each, usually one to five arms that leave the trunk, bend and turn up, and creamy white flowers on the tips of the trunk and arms from late spring (NPS pages for Saguaro National Park and Tonto, Wikipedia, the Arizona arboretum; search summaries). Pixel cacti in critique threads went wrong by shading every column from its outline inward (Aseprite forum, save-point.org; search summaries).

- Cacti were rounded rectangles with a dark strip, a light strip and three lines. Each column is now shaded as a cylinder. The ribs crowd together toward the edges and each one takes a tone from a five-step ramp: a cool rim on the far edge, a dark band, the mid tones facing the camera, then the lit side and the warm key on the road side. Every rib has a dark groove, a lit ridge and pale spines. Arms leave the trunk, bend and turn up, lit on top and dark underneath. The flowers are cream with yellow centres. The barrel cacti have curved ribs and a crown of yellow flowers.
- Bushes read as rocks. They are now one shrub per flora. Palm themes get a leafy shrub built from clusters, dark at the core and lit on the road side, with a few blades breaking the outline. Desert themes get an agave, a rosette of thick pointed leaves lit along the road-side edge of each. Pine themes get a juniper, with snow on the snowy ones.
- Pines got a ragged hem of drooping branch tips, a cool shadow that each tier throws on the one below, and needle strokes, lit on the road side and cool in the shade.
- The palms are unchanged; passes 2 and 3 already gave them this lighting.

## Mountains

The ranges already had atmospheric perspective and lit faces (pass 2). Their shadow colours are now hue-shifted toward the theme's cool sky rather than only darkened. Gullies run down the fall line, darker on faces turned from the sun and lighter on faces toward it. On the snowy themes the summits carry snow, white on the sun side and pale blue in the shade. With no rocks article to go on, this rests on the same rules as the rest of the pass.

## The road

Pseudo-3D racers paint the road in alternating light and dark bands that sweep toward the camera, which is most of what reads as speed, with red and white rumble strips along the edges (Lou's Pseudo 3D Page, Lexaloffle's Pico-8 threads; search summaries). In the US a broken lane line is 10 ft of paint and a 30 ft gap (Indiana's MUTCD, search summary), and the FHWA finds an edge line laid over the rumble strip easier to see at night (search summary).

Our road was one flat fill under the grid, edges and dashes. It is now bands of asphalt, 1.6 units long and alternately 7.5% lighter, that move with the distance driven and take on the horizon glow toward the horizon. Rumble strips sit inside both edges to about 20 units out, short blocks in the theme's edge colour and a pale one. A raised reflector sits in the middle of every gap between dashes. The neon edge runs just outside the rumble strip rather than over it, as the FHWA has it, because over it the edge would hide the blocks. The dashes keep their old 1 to 1.4 rhythm, not the real 1 to 3: at this speed and scale a 1 to 3 gap leaves one dash on screen per lane.

## Cones, barricades and the arrow board

A Type III barricade has three rails with orange and white stripes sloping down at 45 degrees toward the side traffic passes, stands at least 5 ft tall and 4 ft wide, and may carry flashing lamps on the top rail. A Type C arrow board is at least 96 by 48 in with at least 15 lamps, readable from a mile, and shows an arrow, a sequential chevron or a caution pattern (MUTCD chapter 6F, the 2003 and 2009 editions and the Oklahoma and Montana copies; search summaries).

- The cone was a flat orange triangle. It is now shaded as a cone lit from behind: the side toward the middle of the road catches the light, the edges turn away into shadow, and a hot streak runs down the lit side. The white bands are shaded the same way with a glint, and the base shows its lit top and shaded front.
- The barrier was one striped rail on two posts. It is now a Type III barricade: three rails with 45-degree stripes, a lit top edge and a shadow under each, legs with feet, and an amber lamp on each end that flashes, each barricade on its own phase. The stripes slope the same way in every lane, which the standard would not allow.
- The arrow board was a 13 by 7 dot matrix at a 10 px pitch, which shrank to a blur a few units out. The arrow is now 17 big hooded lamps along its shaft and head, on a black 2:1 panel with a frame, on a braced mast over a trailer with fenders, tyres and jacks. It reads as an arrow from as far as it can be seen.

## Traffic

OutRun's road had slower everyday cars on it, Beetles among them (TV Tropes, search summary; exotica's list of its traffic is behind a bot check). In the US in 1985 the best sellers were the Ford F-Series at 562,507 and the Chevrolet C/K at 436,910, both pickups, and the best-selling car was the Cavalier, sold as a coupe, sedan, hatchback, wagon and convertible (bestsellingcarsblog, search summary). Every one of our five traffic cars was the same wedge coupe in a different colour.

Four everyday cars joined them, all from the same lofted model, with no brand:

- a maroon notchback sedan with a high trunk and wide slatted lamps;
- a tan estate with wood panels along its flanks;
- a navy pickup with an open bed (a dark floor with ribs between the rails);
- a white minivan with two stripes.

The estate, the pickup and the van have tall lamps up the rear corners with a tailgate between them, a style the coupes do not use. Pickups, vans and the estate stand taller than the coupes, so they hide more of the road behind them, as real ones do.

## What building it showed

- The scene already had a function called `ramp` (the difficulty curve), so the shading helper is `hue`.
- The skyline's rim lines first used the sun's brightest colour, and every block outlined itself in glowing yellow. They now use a mix of the orb's darker tones and the theme glow at 0.4 to 0.7 alpha.
- A blurred rim line on every block doubled the time to draw a theme. Without the blur it is back to what it was (in headless Chrome, 26 to 52 ms a theme now against 26 to 46 before; the first theme drawn is always the slowest). After `pixelize` the blur only showed as a faint dither anyway.
- Road bands 5% lighter were lost under the scanlines; 7.5% shows and still leaves hazards clear.
- The first leafy shrub had gaps at its foot, so a low row of clumps closes it.
- On the taller rears the plate stretched into a tall block of bars that read as a grille. It is now capped at about 2 to 1.
- `tests/traps.cjs` over 30 minutes: no hazard in an arrow's lane, nothing unavoidable at 1.5 units, 10 tight spots at 3 units (the usual 5 to 13). The playtest holds 58 to 60 fps in headless Chrome.

Proposals not applied: sel-out outlines (pass 11); stripes on a barricade that slope toward the open side; a caution pattern or sequential chevron on the arrow board for a middle-lane closure.

Sources:
- https://www.slynyrd.com/blog/2019/2/23/pixelblog-14-cityscapes (read), https://concepts.app/en/tutorials/draw-cityscape/ (search summary)
- https://www.slynyrd.com/blog/2018/12/12/pixelblog-12-to-the-stars (read), https://community.aseprite.org/t/moon-surface-texture/11887 (search summary)
- https://www.slynyrd.com/blog/2019/3/7/pixelblog-15-plant-life (read)
- https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes, https://opengameart.org/content/chapter-4-shadow-and-light, https://www.adobe.com/uk/products/firefly/discover/how-to-make-pixel-art.html, https://medium.com/pixel-grimoire/how-to-start-making-pixel-art-4-f57f51dcfa02 (shading, search summaries)
- https://www.nps.gov/sagu/learn/nature/saguaro.htm, https://www.nps.gov/tont/learn/nature/saguaro.htm, https://en.wikipedia.org/wiki/Saguaro, https://www.arboretum.arizona.edu/snyder-preserve-carnegiea-gigantea (saguaro, search summaries)
- https://community.aseprite.org/t/created-pixel-art-of-this-cactus-constructive-criticism-welcome/15051, https://save-point.org/printthread.php?tid=3780 (pixel cacti, search summaries)
- https://www.extentofthejam.com/pseudo/, https://www.lexaloffle.com/bbs/?tid=35767 (road bands and rumble strips, search summaries)
- https://www.in.gov/dA/687d4913e7/IMUTCD-Part-3-11th-ed.pdf?language_id=1 (lane lines), https://highways.dot.gov/safety/rwd/keep-vehicles-road/rumble-strips/technical-advisory-shoulder-and-edge-line-rumble-strips (edge lines over rumble strips) (search summaries)
- https://mutcd.fhwa.dot.gov/HTM/2009/part6/part6f.htm, https://mutcd.fhwa.dot.gov/HTM/2009/part6/fig6f_06_longdesc.htm, https://www.odot.org/traffic/mutcd2003/pdfVersion/pdfs/Ch6F.pdf, https://ftp.mdt.mt.gov/other/webdata/external/const/wzsm/typeiii_barricade_guidance.pdf (barricades and arrow boards, search summaries)
- https://tvtropes.org/pmwiki/pmwiki.php/Videogame/Outrun, https://bestsellingcarsblog.com/1986/01/usa-1985-ford-f-series-and-chevrolet-cavalier-on-top/ (traffic, search summaries)

# Pass 13: the Phaser docs, and 16-bit game and level design

2026-12-20. During the efficiency pass (decision 26) Ryan asked for two more things: to check our use of Phaser against its docs, and deep research on 16-bit game design and level design, to see what could be done better. The docs are at phaser.io/oss/docs, read in the built-in browser. For the design half I read the articles listed at the end. Where only a search summary was available, the source list says so. Then I measured the game against what they say. Nothing in this pass has been built; the proposals at the end are for discussion.

## The Phaser docs against our code

I read the pages on game config, Graphics, Text, BitmapText, Textures, Group, Tweens, SpriteGPULayer, TileSprite, the Scale Manager, Image, Time and RenderTexture.

- Our config is what the docs give for pixel art: `pixelArt` (which turns off antialiasing and rounds pixels), a small canvas scaled with FIT and CENTER_BOTH, NEAREST filtering.
- A Text renders to a canvas of its own and uploads it to the GPU whenever it changes, and the docs point to BitmapText for text that changes often. Our score, combo and MPH now change at most ten times a second; BitmapText would end the uploads but needs a bitmap font built from Press Start 2P with the stroke and shadow baked in (Known limits).
- `render.autoMobileTextures` is on by default and makes phones batch one texture at a time. That is why the game makes 78 to 105 draw calls a frame as an Android phone and 10 to 16 on desktop. `?mt` turns it off for a test on the Pixel.
- The docs describe Phaser 4.3, which draws lines and stroked paths as signed distance fields and caches the triangles of filled paths. We are on 4.2.1. The road and the tail light trails no longer use lines or paths (decision 26), so an upgrade would not change how they look; nothing we use needs 4.3, so it can wait for a reason.
- Groups are the docs' way to pool objects. Our pools are plain arrays, which do the same job with nothing extra on the display list. SpriteGPULayer is for very large numbers of static sprites, which this game does not have.
- Images are cheaper than Sprites when nothing is animated frame by frame. Scenery, hazards and cars are Images; the drift and the traffic views swap textures by hand.

## What the games and the writing say

Short stages with a goal you can see. OutRun's checkpoints add time to the clock and the run is five stages at most. At the end of each stage the road forks, and the five goals stand for different difficulties, so the player picks the harder or easier road. Super Hang-On made each stage about half the length of Hang-On's and added more of them: 6 in the easiest course, 18 in the hardest. Top Gear gives three nitros a race, and its longer races need a pit stop for fuel.

Teach with the level. Nintendo's four-step pattern, taken from kishotenketsu (the four-part shape of Chinese poems and four-panel comics), introduces an idea where it is safe, develops it, twists it, then concludes, all inside one level (Koichi Hayashida, as reported). Mega Man X's first stage teaches the wall jump without a word of text. The term for the safe first look is an antepiece: a smaller version of the challenge, met before the real one.

Pacing is a sawtooth, not a ramp. Mike Stout defines intensity as how hard a part feels against the parts around it, and pacing as the ratio of intensity to rest. His fifth principle: "If it's always turned up to eleven, eleven becomes the new five." A difficulty guide (bugnet.io) argues the same, with breathers between the climbs and each new idea brought in below the player's current level. Marcelo Raimbault, studying popular runners, splits a run into blocks:

- a warm-up of 7 to 12 seconds with nothing to fail;
- a calibrate block, a first obstacle placed off the player's line, so it warns rather than kills;
- a reward block of collectibles in a pattern, also safe;
- challenge blocks;
- rest blocks two to three times as long as a reward block, with collectibles, at least every so many challenges;
- after a rest, a special challenge, eased into with a basic obstacle first;
- after a restart, time to get used to the speed again.

Reaction time. A Game Developer article on fast mobile runners puts human reaction at about 200 ms under constant attention, and says a relaxed game should allow 400 to 500 ms. Add the time the move takes, and its example needs about 650 ms from first sight to landing.

A trail to follow. In Sonic the rings draw the eye along a path, and since they also absorb a hit, the level can be harsher while the player stays in control (fan analyses; less certain). Our tapes repair the shield, so they can do both jobs too.

Traffic as a chance to score. In the Traffic Racer family a close pass builds a combo multiplier that breaks if too long goes by without another (third-party write-ups). Pass 4 proposal 4 is the same idea.

Feel. Jan Willem Nijman's "The Art of Screenshake" takes a dull shooter through about 30 small changes. A step-by-step recreation lists among them permanence (debris that stays), camera kick, screenshake and hit pause, a freeze of a few frames on impact. We have the shake, the smoke and the flash, but no hit pause.

Goals across runs. Many of Jetpack Joyride's missions count across runs (break through a wall ten times), which tells the player the game is about many runs, not one.

## What Neon Horizon does now

Measured by fast-forwarding the game as `tests/traps.cjs` does, with a driver who is never hit, over one pass through all 25 themes.

Inside a level, difficulty is flat. The gap between rows and the chance of two hazards are fixed for the level, and speed rises by 0.8 over it. Hazards reaching the car each second, by tenth of the level (roadworks cones counted apart):

| Levels | 1st | 2nd | 3rd | 4th | 5th | 6th | 7th | 8th | 9th | 10th |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 to 5 | 0.13 | 0.81 | 0.87 | 0.74 | 1.00 | 0.81 | 0.84 | 0.94 | 0.84 | 0.90 |
| 6 to 15 | 0.13 | 1.31 | 1.29 | 1.34 | 1.29 | 1.21 | 1.33 | 1.08 | 1.40 | 1.14 |
| 16 to 25 | 0.33 | 1.58 | 1.64 | 1.78 | 1.52 | 1.78 | 1.46 | 1.91 | 1.58 | 1.64 |

Roadworks add 0 to 1.2 more, wherever a closure happens to fall. Apart from the opening there is no rest and no peak; the only change of pace is the clear run to the gate.

The opening is a little short. The first hazard reaches the car 6.0 s into levels 1 to 5, 5.2 s into 6 to 15 and 4.6 s into 16 to 25, against Raimbault's 7 to 12. The level banner is up through most of it, which helps. The first row can land in the player's lane.

Levels get shorter as they get faster, and the songs do not fit them. `LEVEL_LEN` is a distance, 520 units, so a level with no hits lasts 70.4 s at level 1, 58.7 s at 5, 54.2 at 10, 51.3 at 15, 49.0 at 20 and 47.3 at 25. The loops go on down to 45.2, 43.3 and 41.6 s. A song's form is 32 bars, 55 to 74 s by tempo, and the final chorus (bars 25 to 32, the lead doubled) is its peak. Against each theme's songs:

- 53 of the 64 theme songs never reach their last bar in a hit-free run. On average half the final chorus is heard.
- The other 11, on levels 1 to 4, run out before the level does and go back round into the verse for a few seconds before the gate (SUNSET STRIP: a 62 s song in a 70 s level).
- From about level 14 on, little or none of the final chorus is heard: AURORA 23%, ROSEWATER 4%, AFTERIMAGE 3%.
- The slow songs on the late levels (RED ROCK at 112 BPM, LOW TIDE at 110, CLOUD NINE at 104) reach the finish line during their breakdown, the quietest part of the song, and the big ending lands there.

The CLAUDE.md line "32 bars, 63 to 68 s by tempo, so a whole song fits in one level" was only true for level 1.

How long a hazard can be read before it arrives. A cone is the smallest hazard: 47 rows of its half-size texture, drawn at 1.2/z, so 56.4/z canvas pixels tall. I took 4 to 6 canvas pixels (plus its outline) as the size at which it reads as a cone; that threshold is my estimate. The time from there to the car:

| Speed | Where | Cone 4 px tall (z 14.1) | 6 px (z 9.4) | 8 px (z 7.1) |
|---|---|---|---|---|
| 7.0 | level 1 start | 1.83 s | 1.16 s | 0.83 s |
| 10.0 | level 10 end | 1.28 s | 0.81 s | 0.58 s |
| 11.4 | level 25 end | 1.13 s | 0.71 s | 0.51 s |
| 12.9 | fourth loop on, end | 0.99 s | 0.63 s | 0.45 s |

Our lane change takes the car out of a lane in about 30 ms of its 320 ms tween; a tap steers when the finger lifts and a swipe after 40 world px, so a move costs perhaps 100 to 150 ms. Against the article's 400 to 500 ms reaction, the late loops leave about that much and no more if a cone is first read at 6 px. Cars are bigger and close at 0.42 to 0.72 of road speed, so they give far more time.

New hazards come in at full strength. Trucks start at level 3 as 18% of traffic and cutters at level 6 as 30% of cars, from the first row, with a banner. Nothing makes the first one safe.

Tapes are single, in a random free lane, on half the rows. They never form a line or lead anywhere.

Across levels the ramp only rises (the square root of progress through the 25 themes), with no easier level after a hard one.

## Proposals, ranked

1. A level the length of its song, shaped by it. Set each level's length from the song it deals: the song's 32 bars in seconds times the level's mean speed, so the gate arrives on the last chord. Then let the song's sections set the spawner. The intro is the warm-up. Verse and chorus build. The breakdown is the rest: no hazards, a tape trail. The final chorus is the peak, with the shortest gap of the level. Finally, the big ending at the gate. This is Neon Drive's and Audiosurf's idea of levels shaped by the music (pass 4, proposal 6), done as pacing rather than as obstacles on the beat, and it gives every level the shape the sawtooth and the four-step pattern ask for. The cost: late levels get longer (47 s to about 55 to 74 s by song), so there are more hazards in a level unless the density comes down a little, and three stars get harder. Two choices for Ryan. Should a level's average density stay as now or come down to keep the level's total hazards about the same? And when hits make the car late, should the band hold the last bars until the gate or go round into the verse as level 1 does now? Holding changes the music, so it waits for his word (decision 14). Code cost: the spawner reads `Music`'s section and bar, which it already tracks; no new objects or textures.

2. If not 1, a sawtooth inside the level anyway. Keep the distance, but give each level a rest of about 4 s around 60% of the way with a tape trail, and build to the tightest gap just before the last 40 units. The average density stays the same, so `tests/traps.cjs` and the star thresholds stay comparable.

3. A calibrate row. The first row of every level, and the first after a retry, avoids the player's lane at the moment it spawns. A one-line check in `spawnRow()`.

4. Antepieces for trucks and cutters. On the level that introduces each (3 and 6), the first one comes alone, with nothing else within a few rows, and the first truck in a lane away from the player. After that they come at the usual rate.

5. Tape trails. Three to five tapes in a line, sometimes stepping one lane, in the rest of proposals 1 and 2 and down the arrow's lane through a roadworks closure. They lead the eye to the safe line, as Sonic's rings do, and they repair the shield. Each tape is six images (the sprite and five outline copies), so a trail is about 30 images over a few seconds, about as many as the game makes now; pooling hazards and tapes (Known limits) would make them free.

6. Watch the late loops rather than act now. At the fastest loop a cone first read at 6 px leaves 0.63 s, against 0.71 at level 25. Capping the loop bonus at +1.0 instead of +1.5 only buys 0.03 s; drawing far hazards a little bigger than the projection says would buy more but changes the look. Leave it until the loops feel unfair on the phone.

7. Hit pause. Freeze the road for about 60 ms on a hit and 120 ms on a wreck, with the music running on. No new objects; Ryan would have to judge it on the phone.

8. A close-pass bonus (pass 4, proposal 4). Points and a combo step for passing a car in the next lane while staying in yours. Uses the existing popup pool.

9. A fork at LEVEL CLEAR, after OutRun. The results offer two ways on: the next theme as usual, or a harder road (the same theme faster, for double score). It would need its own stars, and so its own saves, so it is a bigger change.

10. A sawtooth across levels: every fifth level holds the ramp back a step, as a breather before the next climb. Low priority; a casual player meets a new theme every level anyway.

11. Missions that count across runs, shown in the garage (take 100 tapes, clear a closure without a lane change). Lowest; the stars already do some of this.

Proposals 3 and 4 are small and change nothing Ryan has approved. Proposal 1 is the big one, and it touches the music, so it needs his decision first.

Sources:
- https://phaser.io/oss/docs/ (read: game config, Graphics, Text, BitmapText, Textures, Group, Tweens, SpriteGPULayer, TileSprite, Scale Manager, Image, Time, RenderTexture)
- https://en.wikipedia.org/wiki/Out_Run, https://strategywiki.org/wiki/Out_Run, https://www.hagerty.com/media/?p=372189 (OutRun's stages and forks, search summaries)
- https://en.wikipedia.org/wiki/Super_Hang-On, https://strategywiki.org/wiki/Super_Hang-on (search summaries)
- https://en.wikipedia.org/wiki/Top_Gear_(video_game), https://moegamer.net/2018/02/23/snes-essentials-top-gear/ (search summaries)
- https://www.engadget.com/2015/03/17/super-mario-3d-world-design/, https://www.mcvuk.com/development/video-nintendos-level-design-secrets-in-four-steps, https://en.wikipedia.org/wiki/Koichi_Hayashida (kishotenketsu, search summaries)
- https://medium.com/cores-of-game-design/another-approach-for-teaching-gameplay-antepieces-challenges-and-megaman-x-55c88e13443e, https://www.nintendolife.com/features/soapbox-mega-man-xs-tutorial-is-the-perfect-intro-to-capcoms-sublime-sub-series (Mega Man X, search summaries)
- https://www.gamedeveloper.com/design/trinity-part-6-intensity-ramps (Mike Stout, read)
- https://bugnet.io/blog/difficulty-curves-how-to-get-them-right (sawtooth, search summary)
- https://www.gamedeveloper.com/design/studying-gameplay-progression-on-runners (Marcelo Raimbault, read)
- https://www.gamedeveloper.com/programming/mathematics-and-psychology-to-improve-ux-in-fast-paced-platform-games (reaction time, read)
- https://www.gamedeveloper.com/design/10-ways-in-which-sonic-the-hedgehog-wasn-t-about-speed, https://forums.sonicretro.org/threads/dudes-intro-to-basic-level-design-principles.13538, https://goombastomp.com/?p=174222 (Sonic, search summaries)
- https://www.drifted.com/traffic-racing/, https://www.drifted.com/gt-traffic-racer/ (close-pass combos, search summaries)
- https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games, https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects (Nijman, search summaries)
- https://gamedeveloper.com/design/enjoyride, https://www.gamedeveloper.com/design/video-depth-in-simplicity-the-making-of-i-jetpack-joyride- (Jetpack Joyride, search summaries)

## Trucks that still looked tipped, and what the 16-bit games do

Ryan, playing on the phone the same day: the trucks still looked slightly off, still pointed down when passing. The camera had gone from 150 units up to 400. Working the projection through showed why 400 was not enough, and that only one height is.

The game draws traffic at `CAR_B / z` world pixels per model unit (`CAR_B` is 0.98), standing on the road at depth z, and the road's horizon sits `D / z` (620 / z) pixels above any point on the road at that depth. A frame rendered from a camera H units up puts its own vanishing point H x `CAR_B` / z pixels above the wheels. At 150 that was 147 / z, at 400 it was 392 / z, still 228 / z short: at a passing depth of about 1.3, some 175 world pixels under the horizon. The trailer's top edges ran toward that point while the road's edges ran to the horizon, and the eye reads a box whose edges converge below the road's as tipped forward. Both terms scale with 1 / z, so a single height fixes it at every depth: H = D / `CAR_B`, 633 units. Sideways the same holds: in a side lane the road's vanishing point is 220 / z pixels across from the lane, so the camera sits 220 / `CAR_B`, 224 units, to the side (it was the car's 90 times 2.2, 198).

What the games and the writing say:
- Lou's Pseudo 3D page: road sprites are flat images scaled by 1 / z and stood on the road at their base. Whatever viewpoint the art was drawn from is baked in; nothing in the projection corrects it.
- Pico Racer (kometbomb, 2016): sprites always face the camera, so under a perspective projection they look turned toward it unless several angles are drawn. Its cars use angle frames, and, an idea taken from Lankhor's Vroom, are built from separate sprites at slightly different distances (rear, middle, front), so the rear wheels slide against the front as the car moves across the road.
- Unity and three.js threads on billboards: they do not foreshorten, the usual advice is an orthographic camera, and a gamedev.net thread picks a prerendered frame from the direction between camera and object, which is what our L, C and R views do. None covered matching a prerendered sprite's camera height to the scene's horizon; that came from the projection above.
- No ripped OutRun truck sheet turned up to compare against.

What was built: trucks render from 633 units up and 224 to the side. One sprite can only be the right length at one depth, so `TRUCK_Z` renders the side views as seen from 2 units out (where a truck is passed) and the straight view from 5; nearer than that a truck looks a little short, further a little long, but its lines always meet the horizon. A camera that high sees the roof, as it sees the road, so the trailers got roof detail. If the length shows on the phone, Vroom's trick is the next step: the tractor as a second sprite at its own depth.

## What was built from the proposals, and what it measured

Ryan picked proposals 1, 3, 4, 5 and 7, keeping today's hazard rate and holding the last bars when the car is late.

- The gate. `fitLevel()` runs the speed model forward from the moment the song's intro begins and puts the gate where the car will be as the 32 bars end, less the sequencer's 0.2 s lookahead and half a beat, so the big ending asked for there lands on the bar line after the last bar. In real time with nothing hit the car crossed 9 ms early of that aim on level 1 (PALM DRIVE) and 5 ms on level 25 (VICTORY LAP), against a window of about 0.25 s either side.
- Late cars. With the hold on, the sequencer goes back four bars at the end of the final chorus, with a crash, and the ending comes on the first beat after the gate. Rendered (`node music.cjs hold`): the held bars sit at -17.2 dB in SUNSET STRIP and -15.6 in BLACKOUT, the same as their final choruses.
- Length. In the fast-forward a level runs 58 to 73 s and 480 to 790 units; level 1 is about 480 against the old 520, level 25 about 670.
- The rate. A first try (gaps of 1, 0.9 and 0.8 of the level's by section) came out 7% under the old build a second, most of it in closures: the same number a level as before, in longer levels. The section gaps are now 0.95, 0.87 and 0.78 and the roadworks chance 12% to 17.5% (9% to 13% before). Over levels 1 to 25 the hazards a second then match the old build level by level within the noise between runs (about 7%): 1.62 a second over the 25 against 1.60. Closures come about 2.4 a level.
- The rest. Six to nine tapes reach the car in the breakdown, and no hazards.
- Antepieces. Spacing them by spawn distance was not enough: on level 6 the first cutter came in with two slow trucks from the row before, because trucks close at under half road speed. They are now checked by arrival time and keep all three lanes clear around them.
- `tests/traps.cjs`: no hazard in an arrow's lane in 61 to 71 closures, nothing unavoidable at one lane per 1.5 units, and 7 and 9 a half hour that need a lane change in under 3 units (5 to 13 before).
- `tests/perf.cjs`: 76 to 82 draws a frame, 16 MB of textures (the truck frames are a little smaller), 32 MB of heap, no late steps.
- The hit pause (60 ms on a hit, 120 on a wreck) works as built; whether it feels right needs the phone.

Sources for this section:
- https://www.extentofthejam.com/pseudo/ (Lou's Pseudo 3D page, also cited in passes 2, 11 and 12)
- https://www.moddb.com/games/pico-racer/tutorials/perspective-tricks-in-pico-racer (read)
- https://discussions.unity.com/t/2d-sprites-with-perspective-camera/146239, https://discourse.threejs.org/t/correcting-sprite-group-alignment-on-fov-distortion/75614, https://gamedev.net/forums/topic/717455-sprite-sheet-pseudo-3d-full-freedom-rotation (search summaries)

# Pass 14: why the songs blur together, and the glitches that come and go

Ryan, 2026-12-20, after playing v1.2.0 in the app through 16 levels: the music is a lot better, but it still glitches now and then in later levels and then clears up, and the songs are too alike; he could barely tell them apart. He asked for deep research on 80s synthwave and darkwave so that each song has its own life and story, without running into the problems decisions 22, 25 and 26 fixed. He also asked that nothing be rebuilt until a direction is agreed, as with pass 10.

## What the 67 songs share

Counted from `SONGS` and the arrangement code:

- One form. Every song is intro 4 bars, verse 8, chorus 8, breakdown 4, final chorus 8, with the same moves on the same bars: the filter opening over the intro, a riser and snare build in bar 4, a crash on every section, the soft melody over the breakdown, the lead doubled an octave up in the final chorus.
- One band. Bass, pads, an arpeggio, a hook voice and a lead play every song, through the same mix and effects. What changes is the lead's wave (19 square, 17 saw, 10 saw brass, 10 distorted saw, 5 square brass, 3 triangle, 2 distorted square, 1 sine), the hook voice (29 bell, 22 pluck, 16 stab) and the drum feel (32 four on the floor, 17 break, 9 two, 7 half, 2 heavy). The kit is the same, with a heavier version for the dark songs.
- One chord a bar. Every verse has 4 chords and every chorus 8. No chord is held for two bars, none changes mid-bar, and no song changes key.
- A narrow tempo band: 63 of 67 sit between 110 and 139 BPM, 28 of them in the 120s.
- The arpeggio plays all the way through every song, and in 43 of them it runs in straight 16ths.
- Melodies move in quarters and eighths (1,301 of 1,898 notes, 69%), 3.6 notes a bar at the median. The 8-bar chorus melody is stated and then repeated; it is never developed.
- Every song opens the same way: pads and the arpeggio under a closed filter.

So two songs differ in their notes, key, tempo, lead tone and drum pattern, and in nothing else. The first thing a player hears of a new song, its intro, is the same every time, and by the third bar the band is the same band.

## What the music and the writing say

- Generic synthwave guides agree on one thing: a consistent core sound, with each track carried by one recurring sound or motif of its own, and sections of 8 to 16 bars that add or remove one element at a time rather than lurching between structures. Several say the standard verse and chorus is optional. (futureproofmusicschool.com, synthwavetv.com, audlr.com; search summaries)
- Darkwave puts the bass in front: a melodic bass, a chorused electric or a lightly saturated synth, often in eighth-note pulses, carries the song, while pads and drones matter more than a lead. Drum machines sound as if they are in a concrete tunnel. Classic darkwave sits around 110 to 120 BPM, cold wave and minimal wave a little slower and sparer, sometimes with no drums. (easure.net, microgenremusic.com, discomagic.ru, Wikipedia's Cold wave; search summaries)
- OutRun (1986) offered three driving songs, and each was its own style: Magical Sound Shower, which Hiroshi Kawaguchi called "hotter than a Cuban street fiesta", with hand drums and organ; Passing Breeze, which he called sorrowful and others hear as light; Splash Wave, with a sunny driving bass. Choosing the song was part of the game. (The Escapist, GamesRadar, OC ReMix; search summaries)
- Hotline Miami holds a varied soundtrack together with one anchor artist and a shared palette of minor-key synths, then gives particular levels a different kind of track for a reason: a lounge piece, a melancholy one for the level where nobody is killed, another for the score screen. (Hotline Miami wiki, A Closer Listen, ACRN; search summaries)
- Perturbator's Dangerous Days tells one story, a lone cyborg against a machine in the city of 2088, almost entirely through instrumentals, and its tracks range from the breakneck Complete Domination to the slow Last Kiss and a twelve-minute closer. (Scene Point Blank, Release Magazine; search summaries)
- The genre is not stuck at 110 to 140. Kavinsky's Nightcall, the song most people know from it, runs at 91 to 92 BPM (AcousticBrainz, audiokeychain).
- 80s records changed sound from song to song with the instrument: the DX7 electric piano, Juno pads and Oberheim strings, usually chorused; the gated snare; and the drum machine itself. The TR-808 is analog and synthetic, booming kick and robot hats; the LinnDrum sampled real drums at 28 to 35 kHz; the Oberheim DMX stored 8-bit samples and sounds grittier; the Simmons SDS-V is an analog drum synth known for its toms and snare. (thesynthsource.com, Thomann, Wikipedia's Oberheim DMX and Reverb effect; search summaries)
- The late key change, up a semitone or a tone for the last chorus, is the classic 80s lift ("Livin' on a Prayer"), known as the truck driver's gear change. (TV Tropes, Ukulele Magazine)
- How an instrumental tells a story: state a motif plainly, then restate it developed and harmonized, let the pressure drop in a softer section, build again, restate it simply, and close. Tension comes from adding layers and dynamics, avoiding the home chord and playing off the beat; release from thinning the texture and filling it again. (Musical U, Motifkit, a TDPRI thread; search summaries)
- Game composers name repetition fatigue as the most common complaint about looped game music (Winifred Phillips, A Composer's Guide to Game Music). The answers are vertical layering for small changes (adding and removing parts, which our combo layers do), horizontal resequencing for big ones (moving between sections), and longer, slowly evolving loops, which tire the ear far more slowly than short ones. (Wikipedia, Game Developer on GDC 2021 and on horizontal resequencing; search summaries)

## Why ours blur together

Our songs do the thing that makes looped game music tiring, at the scale of a whole run: the same form, the same band and the same moves, sixty-four times. What the research says gives a track its identity is the part we hold constant: the instrument that carries it, the shape of the song, the drum machine, the room, the tempo. The notes alone do not carry identity at this distance, and our melodies, mostly chord tones in quarters and eighths, never develop, so nothing in a song changes enough to make it memorable. There is no song where the bass sings, no song without an arpeggio, no slow song, no key change, no solo, and no song that starts any differently from the others.

## The glitches that come and go

Not measured on the phone; this is what the renders show. Each song was rendered offline at 24 kHz with the combo layers off and fully on, and timed:

- The combo layers add 16 to 50% to the work (median 30%, 32 songs). A hit resets them, which fits glitches that start and then stop.
- The heaviest songs, with every layer on, are BLOOD MOON (level 12), PLASMA (22), COPPERHEAD (19), VICTORY LAP (25), RIMROCK (15), REDLINE (20), SUNSPOT (22) and SKYLINE (11): the fast ones with a distorted lead, the rolling 16th bass and the three-saw bass of the dark songs. They render at 3.7 to 4.3 times real time, against 11 to 14 for the slowest songs, so they cost about three times as much. None of the first fourteen is in that group.
- A phone core is several times slower than this Mac's and slows further as it warms over a long run.

So the likely story is a heavy late song with the combo full, on a phone that has been playing for a quarter of an hour, and it clears when a hit drops the layers or the song ends. `?debug` would confirm it (late steps rising means the main thread; clicks with no late steps mean the audio thread), but the app has no address bar to add it.

The bass is the biggest single cost, as pass 10 found. A test page played the dark chorus bass (a copy of `bass()`: a sine, three detuned saws, two filters, a shaper and four gains a note) as 16ths at 130 BPM for 30 seconds at 24 kHz, scheduled a quarter second ahead as the game does, against the same notes played from buffers the same voice had rendered once, retuned and faded per note: 690 to 710 ms of work live against 19 ms from buffers, about 37 times less.

## Proposals, ranked

1. **Sampled voices.** Render each pitched instrument note by note into buffers when its song is dealt, the way `makeKit` already makes the drums, so a note is one buffer source and one gain instead of a handful of oscillators and filters. The buses stay live (the sidechain, the sweep, the tape, the choruses, the hall and the echo). It should end the glitches, and it frees room for instruments that are too expensive to run live. It is also how the 80s did it: the Fairlight and the Emulator were samplers, as the LinnDrum our kit is modelled on was. Costs, all estimates to check on the phone: 2 to 5 MB of audio per song, two songs held at a time; the render when a song is dealt, which an OfflineAudioContext does off the main thread; and per-note filter movement baked in, with two or three loudness layers for accents. Everything from decisions 22, 25 and 26 stays: 24 kHz, shared strips, nothing with a huge stop time, `tests/music.cjs` and `tests/firefox.cjs` after each change.
2. **A story for every song.** A line written before any notes (say, "3 am, leaving the city: alone at first, then the highway opens up"), and an arc that follows it: what plays first, what enters when, where it peaks, how it ends.
3. **Song shapes that differ.** Seven or eight forms of 28 to 40 bars, each keeping a rest for the game and a peak near the end: a slow burn whose intro builds one instrument at a time; a cold open that starts on the hook at full band and drops back; a solo in place of the second verse; a last chorus a semitone or a tone up; a half-time bridge; a darkwave shape where the bass carries the tune and the lead only comes in at the end; and endings that differ (a hard stop, a held chord, the riff alone). `pace()` and `fitLevel()` would read the song's own section map, so the rest falls in its breakdown and the gate on its last bar. Levels would vary more in length.
4. **An instrument palette.** About sixteen patches, each song choosing its own lead, hook, pad, bass and arpeggio (or none): a DX7-style electric piano, a string machine, a choir, a sax-like lead with breath and bends, an overdriven guitar-like lead and a palm-muted chug, a sync lead, an organ, marimba, a brass section, a chorused picked bass for darkwave, a slap bass for city pop, an orchestra hit, and today's saws, squares, bell, pluck and stab. No two songs in a theme sharing a lead or a hook. Needs 1.
5. **Drum machines and grooves.** Kits after the 808, LinnDrum, DMX and Simmons, hand percussion (congas, timbales, cowbell) for one OutRun-style Latin track, and more grooves: shuffle, hats in eighths or none, ride, tambourine, tom-led patterns.
6. **Melodies that develop.** A motif stated, then moved up a step, turned upside down or shifted in time; call and response between two voices; a counter-melody in the last chorus; chords held for two bars in a verse and changing twice a bar in a turnaround; a pedal bass under moving chords.
7. **A wider spread of tempo and feel.** 85 to 150 BPM: dreamwave around 90, darksynth fast with half-time drums, a few with swing. A slow song would take a shorter form so its level does not drag.
8. **A room for every song.** The hall's size and darkness, the echo's timing (dotted eighth, triplet, quarter), the chorus depth, the sidechain depth and the tape drive set per song: darkwave dry and close, dreamwave washed out.
9. **The debug readout in the app.** A hidden way to show it (holding MUSIC ON for two seconds, say), so glitches can be read on the phone where they happen.

## Open choices for Ryan

- Build the sampled voices first? They change nothing about how a song sounds and should fix the glitches on their own.
- The notes. The sameness lives mostly in the form, the band and the arrangement, so new forms and instruments would carry much of it, but a song with a story needs a melody that develops, so most songs would be rewritten. All 64; or fewer, deeper ones (two a theme is 50); or keep the first fourteen, which he heard and liked, and rewrite the other fifty.
- How far from synthwave: an OutRun-style Latin track, city pop with a slap bass, darkwave with no lead, a guitar-led darksynth track. OutRun and Hotline Miami both mix styles inside one sound.
- Levels varying more in length with their songs (roughly 50 to 85 s).
- A demo first: three songs rebuilt (a darkwave, a slow dreamwave and an outrun with a key change), rendered to WAV for his phone, before any of it goes into the game.

Sources for this pass (search summaries unless marked):
- https://futureproofmusicschool.com/blog/dive-into-synthwave-create-your-own-sound-today, https://synthwavetv.com/how-to-make-synthwave-music-beginner-guide/, https://audlr.com/post/learn-synthwave-production-tips
- https://easure.net/en/pages/darkwave, https://microgenremusic.com/genres/what-is-darkwave/, https://discomagic.ru/en/blog/dark-synth-pop-vs-darkwave, https://en.wikipedia.org/wiki/Cold_wave_(music)
- https://www.escapistmagazine.com/runnin-down-an-out-run-dream/, https://gamesradar.com/classic-game-appreciation-section-outrun/2, https://ocremix.org/song/571
- https://hotlinemiami.fandom.com/wiki/Artists, https://acloserlisten.com/2018/11/04/press-a-the-rhythm-of-violence-in-the-hotline-miami-soundtrack, https://acrn.com/2019/10/18/mindful-miditation-hotline-miami
- https://www.scenepointblank.com/reviews/perturbator/dangerous-days/, https://www.releasemagazine.net/?p=8772
- https://acousticbrainz.org/230d907a-3bbe-4799-a2ba-36a70b93442d, https://www.audiokeychain.com/track/xz/kavinsky-nightcall (Nightcall's tempo)
- https://thesynthsource.com/plugins-for-80s-synth-sounds/, https://www.thomannmusic.com/blog/inspire/5-drum-machines-that-shaped-the-sound-of-the-1980s/, https://en.wikipedia.org/wiki/Oberheim_DMX, https://en.wikipedia.org/wiki/Reverb_effect
- https://tvtropes.org/pmwiki/pmwiki.php/Main/TruckDriversGearChange, https://ukulelemagazine.com/?p=27020
- https://www.musical-u.com/learn/tension-in-music/, https://motifkit.com/tension-and-release/, https://www.tdpri.com/threads/for-those-that-only-create-instrumental-songs-how-do-structure-them.1137548/
- https://en.wikipedia.org/wiki/A_Composer%27s_Guide_to_Game_Music, https://www.gamedeveloper.com/game-platforms/hybrid-horizontal-vertical-structure-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-, https://www.gamedeveloper.com/audio/horizontal-resequencing-and-dynamic-transitions-for-game-music-composers
- The renders and the bass test: measured here, 2026-12-20 (scratch scripts, not committed).

## What was built from pass 14

Ryan chose to rewrite every song ("re-write them all"), heard three demos on the new engine (SUNSET STRIP, NEON DUSK and BLACKOUT) and said "I like it", and the other 64 were written the same way on 2026-12-20. Proposals 1 to 8 are all in; 9, the readout in the app, is not.

- **Sampled voices.** Every pitched note a song can play is found by running its form silently, rendered once in OfflineAudioContexts and kept as its own buffer. Rendered whole at 24 kHz with every combo layer on, eight of the busiest songs took 3.9 to 6.2 s from recorded notes against 12 to 26 s with every note built live, 3.1 to 4.5 times less work, the most on the fast songs that carried the glitches (REDLINE 4.5, BLOOD MOON 4.4, HYPERDRIVE 4.3). Those renders schedule the whole song first, which overstates the cost about threefold for both. A song's bank is 3.8 to 10.7 MB of audio (median 5.9), made in 31 to 106 ms in desktop Chrome, two held at a time. The pads, the drum hits (already buffers), the bus effects and the ending's blips stay live.
- **Stories and shapes.** Each song has a line of story written first, and a form of its own: 31 different forms among the 67, from 28 to 44 bars and 63 to 84 s, with builds, solos, half-time bridges, second verses after the chorus, outros, two-bar breakdowns in the slow songs, and five kinds of intro (a filter build, a cold open on the hook, bass first, the hook over the pad, drums first). Nine songs lift the last chorus a semitone or a tone.
- **Palette.** 7 basses, 12 keys and 10 leads, plus 8 pads. Across the 67: basses synth 19, reese 11, fm 10, pick 9, slap 6, acid 6, 808 6; hooks bell 11, pluck 10, stab 9, vibe, mallet and chime 6 each, horns 5, clav and orchestra hit 4, electric piano and pizzicato 3; leads square 10, saw 9, brass 9, triangle 7, distorted 7, flute 6, sync 6, vox 5, sax 4, wail 4. Within a theme no two songs share a lead or a hook.
- **Drum machines and grooves.** Five kits (LinnDrum-style 18 songs, 808 16, DMX 15, heavy 9, Simmons 9) and 14 grooves, among them a Latin one with clave, congas, cowbell and timbale, a shuffle with swing, a ride groove, a tom-led one, a tambourine one and a gallop.
- **Harmony and melody.** Chords can be held for several bars or change on the half bar, sit over another bass note, and take 20 qualities. Every verse and chorus progression is different from every other in any key, checked by a script, which also kept strong-beat melody notes off the semitone next to their chord and the bass figures on the chord's root, fifth and octave. Songs carry counter-melodies in the final chorus, solos, bridge tunes and comping parts.
- **Tempo.** 84 to 150 BPM, median 120.
- **Rooms.** Every song sets its hall and small-room mix, echo time and feedback, sidechain depth, tape drive and top end.

What the renders measured: choruses at -18.1 to -15.0 dB with no combo and -18.0 to -14.9 with every layer on (the first fourteen of pass 7 sat at -17.2 to -18.9 before the retro layer, and -17.6 to -15.3 after it), peaks at most 0.57, every level change and late finish clean in `tests/music.cjs end` and `hold`, and every song rendered in headless Firefox. The game's own checks pass: the fairness check over 30 minutes (no hazard in an arrow's lane, nothing unavoidable at 1.5 units, 7 tight spots at 3 units, inside the usual 5 to 13), the playtest at 59.9 fps, and the resource check as an Android phone over levels 1 to 5 (60 fps, 68 to 84 draw calls, 25.3 to 32.1 MB of heap, no late steps, one AudioContext, five LFOs). The latin groove's congas made its three songs the loudest, so they were turned down about 3 dB. Not yet known: how it sounds to Ryan, and whether the phone still glitches.

# Pass 15: scoring, the combo, stars, and what makes a level worth replaying

2026-12-20. After 16 levels of v1.2.0, Ryan said the scoring seems arbitrary: 10,000s by the end of level 1, most of it apparently for just driving. He doesn't understand the combo. And two hits give one star even if everything else was perfect. He asked for research on similar games, on what makes them fun to replay, and on other ways to earn stars. I measured what the game pays out first, then read about how other games score, show a combo and hand out stars. Nothing in this pass has been built.

## What a level pays now

The rules, from `update()`, `collect()` and `levelClear()`:

- Driving earns 3 points a unit times the multiplier, every frame. At x1 that is 21 to 34 points a second, by speed; at x5, 105 to 170.
- A tape is 100 times the multiplier (a gold one 1,000).
- The multiplier is 1 + floor(combo / 4), capped at 5. The combo counts tapes since the last hit and resets at every level.
- Stars are 3 for no hits, 2 for one, 1 for more. The clear bonus is 5,000, 2,500 or 1,000.

To see where the points come from, I fast-forwarded levels 1 to 25 with nobody in the way, as `tests/traps.cjs` does. I recorded every tape and hazard as it reached the car, then scored four players against the same roads with the game's own rules:

- **PERFECT** takes the fewest hits a player moving one lane per 3 units of distance can manage, then as many tapes as possible.
- **STRONG** takes 80% of those tapes and is hit once.
- **AVERAGE** takes 60% and is hit twice.
- **CASUAL** takes 40% and is hit twice.

STRONG, AVERAGE and CASUAL are averaged over 300 random runs each. Hits slow the car a little in the game; the model ignores that.

| Level | Song | Tapes | PERFECT (distance / tapes / bonus) | STRONG | AVERAGE | CASUAL |
|---|---|---|---|---|---|---|
| 1 | SUNSET STRIP | 25 | 16,505 (3,605 / 7,900 / 5,000) | 9,853 | 5,800 | 4,329 |
| 5 | HEATWAVE | 40 | 33,006 (8,606 / 19,400 / 5,000) | 20,414 | 11,984 | 7,858 |
| 10 | CORONA | 41 | 27,700 (8,300 / 14,400 / 5,000) | 17,484 | 10,095 | 7,217 |
| 15 | SLOT CANYON | 47 | 34,011 (7,611 / 21,400 / 5,000) | 21,950 | 13,085 | 8,610 |
| 20 | LIGHTSPEED | 56 | 29,605 (8,205 / 16,400 / 5,000) | 18,845 | 11,386 | 7,648 |
| 25 | HORIZON LINE | 50 | 36,367 (8,467 / 22,900 / 5,000) | 24,029 | 14,418 | 9,464 |

Over all 25 levels:

| Player | Distance | Tapes | Bonus |
|---|---|---|---|
| PERFECT | 26% | 59% | 15% |
| STRONG | 30% | 56% | 13% |
| AVERAGE | 38% | 54% | 9% |
| CASUAL | 44% | 43% | 13% |

So the tapes earn the most, and distance is a quarter to under half. It doesn't feel that way because distance is what you watch. The counter climbs every frame whatever you do, and at x5 it climbs five times as fast. A strong player ends level 1 near 10,000 and level 3 near 39,000, so by the time anything has happened the numbers are already big. The multiplier also multiplies the driving, so the combo's reward is mostly more points for time. Levels offer 25 to 65 tapes (median 45), and the breakdown's tape trails add to that.

The combo is invisible until it has already happened. Nothing says that tapes build it, that a step comes every 4 tapes, or that x5 is the top. A missed tape does not break it; only a hit does, so it is really "tapes since your last hit", which the word combo does not suggest. The HUD shows X2 COMBO once it is x2 and drops the text when a hit resets it, with no sign of how close the next step is. The band adds a layer at each step, but nothing ties that to the number on screen. The perfect player spends 17 s of level 1's 65 at x5, and 28 to 48 s of the later levels.

Stars only count hits. STRONG gets 2 stars, AVERAGE and CASUAL 1. A player with two hits who took every tape gets the same single star as one who took none, which is what Ryan noticed.

## Scoring in other games

- **OutRun** scores driving too: points keep coming while the car moves. But the big number is the time bonus at the goal, a million points for every second left on the clock, which is why the best runs take the shortest route (fan wikis and a high-score site, consistent with each other).
- **Crossy Road** scores one point a hop forward and nothing else. Friends' best scores stand along the road at the distance they reached, a target you can see coming (PocketGamer review; a Game Developer analysis calls them a call to action).
- **Subway Surfers** scores distance times a multiplier earned from mission sets, up to 30 (fan guides; the exact formula is not official).
- **Race the Sun:** a player's account says blue tris raise the multiplier and pay 100 times it, and a hit cuts the multiplier by 5 rather than resetting it (TrueAchievements comment, unconfirmed).
- **Writing on scoring.** An itch.io piece on arcade scoring argues for scores tied to skill (combos, accuracy, risk taken), immediate feedback for every gain, and more than one path to a high score. Ben Serviss on Game Developer points to Devil May Cry, which ranks on style, time and orbs found as well as damage, so the best rank asks for a balance rather than one number pushed as high as it goes.

## Combos that can be read

- **Guitar Hero:** a row of 10 lights over the multiplier counts the notes to the next step. Every 10 notes in a row raise it, from x1 to x4. Each step has its own colour, and a miss resets it (Guitar Hero wiki, ScoreHero).
- **Beat Saber:** x1, x2, x4, x8 as the combo grows. A miss halves the multiplier rather than resetting it (BSMG wiki and Road to VR).
- **Downwell:** the combo counts kills before you land, it is on screen as you build it, and landing ends it. Ending a combo of 8, 15 or 25 pays gems, a charge or a hit point (fan wiki and guides).
- **Alto's Adventure:** the scarf grows as tricks are chained and shrinks when you stop. The combo is drawn on the character rather than written in the corner (iMore walkthrough).

The common thread is that progress toward the next step is always visible, the break is an event you see and hear, and the rule fits in one line.

## Stars and grades in other games

- **Angry Birds:** stars by score, with a threshold for each level (fan wiki and guides).
- **Cut the Rope:** each level has three stars to collect, and finishing doesn't need them. Cut the Rope 2 has three separate objectives a level (Wikipedia).
- **Bad Piggies:** one star for reaching the finish. The other two come from goals that vary by level (a time limit, a star crate, no damage, finishing without a given part), and they are cumulative: you don't need all three in one go (PocketGamer guides).
- **Rayman Jungle Run:** 100 lums a level, and a skull tooth at 8, at about half (sources say 45 or 50) and at all 100 (RayWiki, MobyGames).
- **Thumper:** C, B, A or S for each part, from hitting every thump, avoiding damage, perfect turns and bonus thumps (official manual).
- **Beat Saber:** ranks from SS to E by the share of the maximum score (BSMG wiki, Japanese page).
- **Audiosurf:** named bonuses at the end of a song, each a share of the score: Clean Finish (an empty grid, 25%), Seeing Red and Butter Ninja (95% of the red or yellow blocks, 5% each), Ninja Mono (dodge every grey, 30%) (several cheat and wiki sites that agree).
- **Giana Sisters:** a low death count earns up to two of the stars, and other criteria the rest (GOG forum, developer's answer).

A blog on three-star design argues that three stars count up from a baseline, so each reads as an achievement where a five-point scale reads as deductions, and that a lower first result is a visible reason to come back (practitioner opinion, not research).

## Why people play again

- A thesis on roguelikes cites Krall and Menzies (2012): people replay for social reasons, challenge, experience, mastery, impact and completion. I read the summary, not the paper.
- A DiGRA abstract found that flow during play predicted how much people meant to play again.
- Near misses: Clark and others (2009, *Neuron*) found that gambling near misses raised the wish to keep playing. A 2022 replication held up that part, and a Candy Crush study (2016) found near misses gave the strongest urge to continue of any outcome, while also being the most frustrating.
- For Neon Horizon the takeaway is to show how close you came (to a best, to a star) at the moment it is closest.

What the game has for replay now: a best score and stars per level, cars unlocked by stars, the songs dealt differently each time (and so a different level length and pacing), and the secret songs. What it lacks:
- a second reason to replay a level, besides having been hit;
- a target you can see while you drive;
- a way to score besides tapes and time.

## Proposals, ranked

1. **Stars from three goals, each kept once earned.** This is Bad Piggies and Cut the Rope 2's idea: one star for FINISH, one for TAPES (taking at least half of the tapes that reached the car), and one for NO HITS. You can earn them on different attempts. The results screen names each goal as its star pops in (FINISHED, TAPES 31 OF 45, NO HITS), and the garage shows which of the three a level has.
   - Against the measured players, STRONG would earn FINISH and TAPES on any run and NO HITS on a clean one. AVERAGE (53% of the tapes) would earn two, just, and CASUAL (35%) one.
   - The car thresholds (5 to 60 of 75) still count stars, so they stand, but the cars would come a little sooner.
   - Saved stars are a count per level today and would become three marks. An old 3 maps to all three goals. An old 1 or 2 can't say which goals it stood for, so the old count should stay as a floor and no car is locked again.
2. **Points for playing, not for time.** Drop the distance points, so the score only moves when you do something, and every change comes with a popup: tapes times the multiplier, the clear bonus, and close passes if proposal 6 is built. On the measured runs a perfect level 1 falls from 16,505 to 12,900 and an average one from 5,800 to about 3,700. Every point then traces back to something the player did. The multiplier then only multiplies tapes, which makes the combo's reward plain. The softer version keeps 1 point a unit, never multiplied (1,400 to 2,600 a level). Either way the saved bests no longer compare, so they would start fresh.
3. **A combo you can read.**
   - Four pips under the multiplier fill with each tape toward the next step, after Guitar Hero's ten lights, with a colour for each step.
   - A big X3 pops over the car at each step, as the band's new layer comes in.
   - A hit that breaks x2 or more shows COMBO LOST.
   - One line of help on the title screen: TAPES BUILD THE COMBO, HITS BREAK IT.
   - The pips are drawn into the HUD Graphics already redrawn every frame, and the popups come from the existing pool, so there is nothing new per frame.
   - Open: whether a missed tape should cost a step (Beat Saber halves on a miss). It would make the combo measure what its name says, at the cost of being harsher.
4. **Your best, while you drive.** The level's best score in small type under the score, turning to NEW BEST as you pass it. On the results, how close you came: 1,200 SHORT OF BEST, or TAPES 21 OF 45 (2 SHORT). This uses Crossy Road's markers and the near-miss research. It is one Text that changes rarely.
5. **Named bonuses at LEVEL CLEAR**, after Audiosurf: NO HITS, EVERY TAPE, TOP COMBO X5, each worth a share of the level's score in place of today's flat 1,000 to 5,000. It mostly overlaps with 1, so it is lower.
6. **Close passes** (pass 4 proposal 4, pass 13 proposal 8): points and a combo step for passing a car in the next lane while staying in yours. A second way to score, and the one skill the game asks for but doesn't reward.
7. **Missions across runs** (pass 13 proposal 11), shown in the garage. Still last; the three goals of proposal 1 do most of the job inside each level.

What should stay: the shield, the wreck and the retry of only that level. Juul's finding (pass 8) is that cheap failure the player owns is what casual players like. The combo resetting each level, so level scores compare, should stay too.

## Open choices for Ryan

- Stars: three goals (proposal 1), a score threshold per level (Angry Birds, simpler but harder to read, and every level would need tuning), or a softer count of hits (3 for none, 2 for up to two).
- The tape goal: half, 60% or three in four. Measured: STRONG takes 70% of the tapes that reach the car, AVERAGE 53%, CASUAL 35%. A perfect player can reach 71 to 97% at a comfortable lane change (88% on average), and 95 to 100% at the fastest.
- Distance points: none, or a flat 1 a unit.
- Whether a missed tape costs a combo step.
- Old best scores: start fresh, or keep them (they could not be beaten under proposal 2).

Sources:
- https://itch.io/blog/810141/what-makes-a-great-scoring-system-lessons-from-the-arcade (read)
- https://www.gamedeveloper.com/design/just-make-my-numbers-go-up-breaking-our-addiction-to-points (Ben Serviss, read)
- https://giantbomb.com/wiki/Games/OutRun, https://retroxp.substack.com/p/xp-arcade-outrun, https://lvlupscore.com/score/100380 (OutRun's scoring, search summaries)
- https://www.pocketgamer.com/crossy-road/review/, https://www.gamedeveloper.com/design/what-design-lessons-can-we-learn-from-crossy-road- (search summaries)
- https://www.appgamer.com/subway-surfers/strategy-guide/score-multiplier-explained, https://sybo.helpshift.com/hc/ar/5-subway-surfers/faq/211-score-multiplier (search summaries)
- https://www.trueachievements.com/viewcomment.aspx?commentid=1230500 (Race the Sun, a player's comment)
- https://guitarhero.fandom.com/wiki/Multiplier, https://wiki.scorehero.com/GuideScoringSystemFAQ (search summaries)
- https://bsmg.wiki/ranking-guide.html, https://roadtovr.com/beat-saber-studio-shows-get-highest-score-new-video/ (search summaries)
- https://downwell.fandom.com/wiki/Combos, https://www.pcgamer.com/the-compulsive-chain-combos-of-downwell (search summaries)
- https://www.imore.com/altos-adventure-tips-tricks-and-pointers-get-you-past-triple-backflip-and-more (search summary)
- https://angrybirds.fandom.com/wiki/Stars?oldid=5182 (search summary)
- https://en.wikipedia.org/wiki/Cut_the_Rope, https://cuttherope.fandom.com/wiki/Gameplay_elements (search summaries)
- https://www.pocketgamer.com/bad-piggies/bad-piggies-3-star-level-guide-ground-hog-day-levels-1-1-to-1-12/ (search summary)
- https://raymanpc.com/wiki/en/Skull_Teeth, https://www.mobygames.com/game/60410 (search summaries)
- https://thumpergame.com/manual/ (search summary; read in pass 8)
- https://audiosurf.fandom.com/wiki/File:Clean_finish_logo.JPG, https://cheatcc.com/articles/audiosurf-cheats-codes-cheat-codes-walkthrough-guide-faq-unlockables-for-pc-pc/ (search summaries)
- https://gog.com/forum/giana_sisters_series/how_the_starrating_is_calculated, https://yukaichou.com/gamification-analysis/graduated-achievement-design-stars-badges-collections/, https://itch.io/post/13681977 (three-star design, search summaries)
- https://projekter.aau.dk/projekter/files/201284778/Speciale.pdf (Krall and Menzies, cited secondhand), https://dl.digra.org/index.php/dl/article/download/2975/2959/3018 (flow and replay, abstract)
- https://open.library.ubc.ca/cIRcle/collections/24/items/1.0417326 (replication of Clark et al. 2009), https://link.springer.com/article/10.1007/s10899-016-9611-0 (near misses in Candy Crush) (abstracts)

## What was built (decision 29)

Ryan said to build all seven, the same day. They went in with the defaults the open choices named: the tape star at half, no distance points, a missed tape costs nothing, and best scores start again under new keys. One change from the proposals: close calls do not raise the combo, so its rule stays "tapes since your last hit" and fits on the title screen in one line. A close call is a hazard that was in the car's lane nearer than 4 units and missed it, worth a tape's points times the combo. The bonuses at the clear are LEVEL CLEAR +1,000, NO HITS +50%, 90% OF TAPES +25% and COMBO X5 +25%, as shares of the level's points before them. A scripted clean level with 18 tapes taken scored 5,400 for the tapes and 11,800 with the bonuses; a level with one hit and six tapes scored 2,100. Old saves kept every star count: a 3 became all three goals, a 1 the finish, and a 2 the finish and the tapes. None of it has been played by a person yet.

# Pass 16: the title and garage screens

Ryan, 2026-12-20: the loading screens and the loadout screen look a bit generic; look at 16-bit games, see how they handled screens like these, and plan a better one. I looked at the screens themselves (Sega Retro's galleries, the F-Zero wiki, Slipstream's Steam page), read what I could find on title screens, attract modes and reaching a phone screen with one thumb, and mocked up a new title and garage over the running game with its own textures. Nothing in `index.html` has changed.

## What ours do now

The title is the logo bobbing over the scene, TAP TO START blinking, a best score, and six lines of help set in the middle of the road. MUSIC ON sits in the top right corner and CRT ON in the bottom left, as plain words. Getting from the title to the road takes two taps (the title, then DRIVE in the garage).

The garage is two rounded boxes with the same thin pink line, over the dimmed scene. Each holds one thing at a time, a car or a level, with < and > either side, so you can't see how many cars or levels there are, which levels you have cleared or what unlocks next without paging through them. The cars have no words beyond their names. DRIVE is large blinking text with no button under it, MISSIONS is small text in a corner and BACK is small text in the other. Everything is centred text in boxes, which reads more like a web form than a game screen. The car's arrows sit about 270 px down a 960 px screen, in the top third, the hardest place to reach with the thumb of the hand holding the phone.

## What 16-bit racers did

- **OutRun** (arcade, 1986). The title is the logo inside an oval emblem with a little beach scene in it, over the attract mode: the game drives itself on the road behind. The music is picked on the car's radio. The screen shows the driver's hand on the dial and says SELECT MUSIC BY STEERING, so the choice happens inside the car rather than in a menu. Wikipedia credits the radio as a deliberate part of the design (search summary).
- **Turbo OutRun** (arcade, 1989). The logo over a skyline with the dashboard and a hand on the gear lever along the bottom.
- **OutRun 2019** (Mega Drive, 1993). MUSIC SELECT is a list of song names over a wireframe car on a vector grid: the nearest thing in the period to the synthwave look.
- **F-Zero** (SNES, 1990) and **Super Hang-On** (Mega Drive, 1989). The menu sits on the title under the logo (GRAND PRIX, PRACTICE, RECORDS on the road; NEW GAME and PASSWORD), with no separate press start.
- **Road Rash II** (Mega Drive, 1992). BIKE SHOP in its own chrome italic lettering, over a framed card: a portrait of the rider, the bike's name, three short lines of personality ("Very fast. Very expensive. And very, very RED!"), its numbers, and below that every bike as a list with a box cursor.
- **Virtua Racing Deluxe** (32X). Every choice is on screen at once as tiles, the picked one lit and the rest greyed, and each frame's label sits on its top border, breaking it (CAR SELECT, TRANSMISSION). Super Hang-On's Mega Drive mode does the same with COMMAND, RIVAL, MECHANIC and SPONSOR, each with a portrait.
- **Super Hang-On** (arcade, 1987) puts its four classes on a world map. **Power Drift** (arcade, 1988) shows its five courses as postcards along a grandstand, with the drivers in the stands and the cars lined up below. Picking a course is picking a place, and you see all of them.
- **OutRunners** (Mega Drive) shows each car with its driver beside the road and a line about it (EASY HANDLING).
- **Slipstream** (2018), a modern game in this style, sets its HUD on slanted plates. Its Steam page only shows play, not menus.

What they share:

- The screen is a place (a radio, a grandstand, a shop), or the logo is a badge over the game running behind it. Text floating over a dimmed scene, as ours does, is the one thing none of them do.
- Every choice is on screen at once, as a list, a map or a row of postcards, with a box cursor. The picked one is lit and the rest are dim, so you can see what there is and where you stand. Ours pages through one at a time.
- Frames are chunky and bevelled, with their labels on the border, and each screen's name gets its own lettering.
- What you pick has some personality: a line, a portrait, a number.
- The title has few words. Arcade attract modes cycled the title, the score table and a demo (TV Tropes, Giant Bomb, search summaries), and Kotaku's piece on the old title screens calls them the lure, made to sell everything the game stood for. Instructions lived on the cabinet or in the manual.

## Phones

Steven Hoober watched 1,333 people use their phones: 49% held them in one hand, 36% cradled them and 15% used both hands, and 67% touched the screen with the right thumb (cited by Scott Hurff on Game Developer, 2014). With the thumb resting on the lower right, the bottom of the screen is the easy reach and the top corners the hardest. Smashing Magazine's thumb-zone piece says the same: frequent controls at the bottom, rare ones up top. So DRIVE belongs along the bottom, the car and level pickers in the middle, and BACK and the settings toggles in the corners. These figures are from the early smartphone years and the phones are taller now, which only makes the top harder to reach.

Item 5 (filling the screen) will make the world taller on tall phones. If both screens are laid out in three bands (a top bar, the car and level in the middle, the controls along the bottom), anchored to the top and bottom edges, the extra height can go to the middle later without a new layout.

## Proposals, ranked

1. **A garage that shows everything.** Mocked up.
   - Frames are bevelled plates with cut corners and their label on the top border (CAR 2 OF 7, LEVEL 5 OF 25).
   - The car keeps its side view, with a line about it under its name, and under that all seven cars as chips. The locked ones are dark shapes with the stars they need. A tap on a chip picks it, and the swipes and arrow keys still work.
   - The levels are all 25 as postcards in a 5 by 5 grid, each a tiny picture of its own sky, sun, grid and road, with its stars as three pips. The locked ones are dark with their number. Under the grid: the name, the three goals and the best score.
   - The top bar has BACK as an icon plate, GARAGE, and a plate with the stars and the rank that opens the missions.
   - The track row becomes a car stereo with a green LCD, after OutRun's radio (the tapes are the game's collectible, so a tape deck fits).
   - DRIVE is a big plate across the bottom.
   - Cost: the plates and postcards are drawn when the garage opens and never per frame, the chips are the side views at a tenth of their size (no new textures), and the postcards come from each theme's colours in `LEVELS` without drawing its art.
2. **A title that gets you driving in one tap.** Mocked up.
   - The logo stays. Under it a framed panel turns every few seconds between HOW TO PLAY (with a cone, a car and a tape drawn in), YOUR RECORDS (best run, stars, rank, secret tracks) and NOW PLAYING, with dots for the page. It replaces the six lines of help.
   - DRIVE is a big plate naming the level it starts: the first level without all its stars, or the last one picked, with the car last driven. One tap goes from the title to the road. GARAGE and MISSIONS sit either side of the car.
   - Music and CRT become icon plates in the bottom corners, the set the pause button would join (item 4).
3. **An attract mode.** After a few seconds on the title, the car drives itself through real traffic, as OutRun's did, showing what the game is before the first tap. It needs an autopilot (the fairness check already finds safe paths) and spawning on the title, so it is more work and more risk. After 1 and 2.
4. **The logo as a badge**: a frame or emblem behind it, and a glint across the chrome now and then. Small.
5. **A drive-off**: DRIVE makes the car pull out of the garage before the fade. Small.

## Open choices for Ryan

- Levels as a grid of postcards (mocked up), or a road map winding up the screen through 25 stops, which has more character but is harder to fit at this size.
- Whether DRIVE on the title goes straight into a level, or the title keeps leading to the garage.
- A line for each car (I would write them), or names only.
- Whether to build these now or together with item 5, since a taller screen moves things.

The mockups were drawn by a scratch script over the live game with its own textures; they are not in `index.html`, and their spacing is rough.

Sources:
- https://segaretro.org/OutRun, https://segaretro.org/Super_Hang-On, https://segaretro.org/Road_Rash_II, https://segaretro.org/OutRun_2019, https://segaretro.org/OutRunners, https://segaretro.org/Power_Drift, https://segaretro.org/Virtua_Racing_Deluxe, https://segaretro.org/Turbo_OutRun (screenshots viewed)
- https://fzero.fandom.com/wiki/File:F-Zero-main-menu.jpg (screenshot viewed)
- https://store.steampowered.com/app/732810/Slipstream/ (screenshots viewed)
- https://en.wikipedia.org/wiki/Out_Run, https://giantbomb.com/wiki/Games/OutRun (search summaries)
- https://kotaku.com/the-forgotten-art-of-the-video-game-title-screen-5806836 (Luke Plunkett, read)
- https://tvtropes.org/pmwiki/pmwiki.php/Main/AttractMode, https://giantbomb.com/wiki/Concepts/Attract_Mode (search summaries)
- https://www.gamedeveloper.com/design/how-to-design-for-thumbs-in-the-era-of-huge-screens (Scott Hurff, read)
- https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users (search summary)

## What was built (decision 30)

Ryan dropped the postcards: more levels would not fit a 5 by 5 grid, and the grid raised the question of what happens after level 25. At that point the run carried on as LEVEL 26 with theme 1, at full difficulty plus 0.5 speed. Its stars were saved but counted toward nothing, and the garage could not show or start it. He chose to keep the level panel as it was and to make the end of the 25 an event with a second lap. Built:

- Both screens in the bevelled frames of the mockups, each border a texture made once at boot, with see-through glass under it.
- The title: the logo, a panel turning between HOW TO PLAY, YOUR RECORDS and MISSIONS, a DRIVE plate naming the level it starts, GARAGE and MISSIONS, and icon plates for the music and the CRT.
- The garage: a top bar whose stars plate opens the missions, the car frame with a line about each car (my wording, from the specs) and the seven cars as chips, the old level panel in a frame (plus the lap once there is a second), the track as a car stereo, and the music, CRT and DRIVE along the bottom, in the thumb's reach.
- Laps: the levels after 25 are lap 2's, with their own stars and bests, opened one at a time, counted toward the cars and picked in the garage.
- The ending, the first time a lap's last level is cleared: the lap's 25 levels with their goals roll up over the empty road like credits, then a card with the lap's stars, the run's score and the rank, and a tap drives on into the next lap.

Not built: the attract mode, the logo badge and the drive-off (proposals 3 to 5), and the strip of level squares offered instead of the postcards.

# Pass 17: filling the screen, and the pause button

Ryan, 2026-12-20: there is a lot of empty space above and below the game on his phone, a Pixel 11 Pro XL; it has to fill the screen on whatever device it is installed on, minding tall phones, small phones and tablets. The pause button reads as a Roman numeral II, is too big and sits oddly in the corner. I measured his phone from the screenshots he has sent, read the code that sizes the game and the Android wrapper, looked up how Android and the engines handle screen shapes, and built a rough prototype in a scratch copy of the page to render the game at real screen shapes. Nothing in `index.html` changed.

## What ours does now

The world is a fixed 540 by 960 (9:16), drawn on a 270 by 480 canvas, and Phaser's FIT mode scales it to the largest size that fits and centres it. Whatever is left over is the page's background colour.

His phone is 1344 by 2992 pixels, 20:9 (GSMArena; Google's spec page). All eight screenshots he has sent are 899 by 2000, the same shape. In the five taken in the app, the game runs the full width and fills rows 245 to 1848: 80% of the screen's height, with 12% empty above it (the status bar sits over part of that) and 8% below. In the three taken in Firefox it fills rows 304 to 1904, under the address bar. At 20:9 a world 540 wide would be 1202 tall, so the game is leaving 242 world px, a quarter of its height again, unused.

The app enables edge to edge (`EdgeToEdge.enable` in `MainActivity`), but Capacitor's system bars plugin is set to `insetsHandling: native`, which pads the WebView by the status bar, the navigation bar and the camera cutout, so the page lives between them (read in `SystemBars.java`). The activity is locked to portrait.

## The screens it has to fill

- Phones are taller than the game. StatCounter's mobile table for August 2026 has 414x896 (13.6% of visits, 19.5:9), 360x800 (9.3%, 20:9) and 390x844 (6.8%, 19.5:9) at the top. Taller ones exist: a flip phone's inner screen is about 22:9. A 16:9 phone (the iPhone SE's 375x667) is the game's own shape and would see no change.
- Tablets in portrait are wider than the game: 16:10 is 0.625 across for 1 down, against 0.5625.
- **Tablets, open foldables and desktop windows will run the game in landscape whatever the manifest says.** On a screen at least 600 dp across its shorter side, Android 16 ignores `screenOrientation`, `resizeableActivity` and the aspect ratio limits for apps that target API 36, and apps that were letterboxed there now run full screen. The opt-out property only works for API 36; our app targets 37 (`android/variables.gradle`). Games are exempt if they declare `android:appCategory="game"` (Android's guide; Unity's manual), but the exemption keeps the lock by letterboxing the game in a landscape window, the opposite of filling it. Phones narrower than 600 dp keep the lock.
- Split screen, desktop windowing and a foldable opening mid-run change the window's size while the game runs. The manifest already declares the configuration changes, so the activity is not restarted: the WebView just changes size.

## What the system offers

- **Drawing under the bars.** An app that targets API 35 on Android 15 always draws into the cutout area (Android's display cutout guide). With Capacitor's `insetsHandling: css` and `viewport-fit=cover` in the page's viewport tag, the WebView covers the whole screen and the page is told how much each bar and the cutout cover, as `--safe-area-inset-*` CSS variables (and `env(safe-area-inset-*)` on WebView 140 and later) (read in `SystemBars.java`). The scene can then run edge to edge with the status bar's icons over the sky, while the HUD keeps below them.
- **Hiding the bars.** Android's immersive mode guide names games as a use, with a behaviour that brings the bars back for a moment on an edge swipe and hides them again (`BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE`). It warns that hiding them costs easy access to navigation, so it should buy more than space. Capacitor's `hide()` hides them but sets no behaviour (read in the source).
- **Gestures.** On gesture navigation a swipe in from the left or right edge is Back. Our steering swipes sideways, so a swipe that starts at the very edge can be taken as Back. An app can reserve parts of the edges (`setSystemGestureExclusionRects`), but only 200 dp of each edge's height, unless the navigation bar is hidden in sticky immersive mode, when the limit goes. Android's guide says games should reserve edges only during play. Capacitor's activity has no back handling of its own (none in its source), so Back falls to Android's default and leaves the game; our `visibilitychange` pause means the run is paused, not lost.
- **The browser.** A page can't hide Firefox's address bar itself, but the Fullscreen API works in Firefox for Android when called from a tap (caniuse).

## How engines handle it

Phaser 4.2.1's `EXPAND` mode (read in `ScaleManager.js`) keeps the base width when the window is taller than the base shape and grows the height to match, and keeps the base height when the window is wider and grows the width. The canvas always covers the window, and nothing is cropped. Godot's docs describe the same idea as stretch aspect `expand`, and `keep_width` for portrait games, with the extra space for anchored UI. To support both orientations, they suggest a square base so the scale factor is about the same either way. Ours stays 540 by 960, and in landscape the height sets the scale.

Cropping to fill (Phaser's `ENVELOP`) is out. At 20:9 it would cut 54 world px off each side, and a car in a side lane reaches 259 px from the middle at the player's depth against 216 left visible.

## The prototype

A scratch copy of the page uses `EXPAND` and a view rectangle that fills the window. The sky, mountains and horizon glow are drawn as wide as the view, the sky above the old top edge is the gradient's top colour with stars, and the ground, grid and road run to the edges and the bottom. The HUD is pinned to the top and bottom of the view. Rendered at the Pixel 11 Pro XL's shape (448 by 997 CSS px), a 22:9 flip phone, a 16:10 tablet both ways up and an open book foldable (884 by 852), it showed no page errors.

- **Where the extra height goes, at 20:9.** All of it above: the horizon drops from 35% of the screen to 48%, the road looks smaller and the HUD sits in a band of empty sky. All of it below: the car rides up to 72% of the height with 340 px of road under it, which looks odd. Half and half: the horizon at 38% and the car at 82%, close to today's 35% and 90%, and the HUD clears the sun and the city. The half and half split looks most like the game as it is.
- **Wide screens.** In landscape the road becomes the wide view of the arcade OutRun, with the road under 40% of the width at the bottom. It works, but the ground beyond the palms (which stand at most about 900 world px out) is bare grid, and the city stays 540 wide in the middle with the mountains drawn either side. A HUD kept to the middle 540 px looks crowded at the top of a landscape screen.
- **Menus.** The title and garage stay a column 540 wide in the middle, which suits landscape as it is. On a tall phone their bottom row needs pinning to the bottom edge, or a band of road is left under it.
- **Cost.** The sky, mountain and glow textures for a theme grow with the view: about 0.38 MB at 540 wide, 1.09 MB at the 1536 a 16:10 landscape tablet needs, and 0.13 MB more for the sky above on a 20:9 phone. The road and its objects are the same in portrait. Draw calls and frame rate on a wide screen were not measured.

## The pause button

`II` is set in Press Start 2P at 32 px, and that font's I has serifs, so two of them read as the numeral. After the score it is the biggest thing in the HUD, while its tap area is only the text's box, about 72 by 40 world px: 27 to 33 dp tall on phones 360 to 450 dp across, under the 48 by 48 dp Google asks for (Apple asks 44 by 44 pt). The guides say a small icon can keep a larger tap area, and the thumb-zone studies in pass 16 put the top corners hardest to reach, which suits a button that should not be hit by accident. MUSIC ON sits next to it as words, and CRT ON in the bottom left.

Two shapes were mocked up, both 80 world px square to tap (at least 48 dp on any phone 324 dp across or more):

- a small plate 44 px square with two bars in it, the same bevelled plate as the music and CRT buttons on the title and garage;
- two bold bars with the HUD's dark outline and hard shadow, no frame.

Either way MUSIC ON and CRT ON leave the HUD and move to the pause screen, as the speaker and television plates from the title and garage (M and C still work), so the top right corner holds only the pause button, the speed and the best.

## Proposals, ranked

1. **Fill every screen with `EXPAND`.** The 540 by 960 the game was designed in stays the middle of the view. A taller screen adds sky above and road below; a wider one adds ground, sky and mountains to the sides. The HUD keeps inside the safe area, pinned to the screen's edges. Menus stay a column in the middle with their top and bottom rows pinned to the edges. When the window changes size (a fold, split screen, a rotation on a tablet) the game pauses, works out the view again, moves what is pinned and redraws the wide textures if they are now too narrow. Shapes past about 2.4 to 1 either way (a sliver of split screen) get bars, as they would today.
2. **Draw under the system bars** (`insetsHandling: css`, `viewport-fit=cover`), with the HUD below the status bar and the camera cutout. With the bars still showing, this alone gives the whole glass to the game.
3. **Hide the bars during a run and give Back a job.** Sticky immersive while driving, the bars back in menus. Back pauses a run (and goes back a screen in menus) instead of leaving the app, and the side edges are reserved for steering while driving. Small native changes in `MainActivity`.
4. **More scenery when the view is wide.** A second row of palms and bushes further out when the view is wider than 540, and the mountains' outline measured from the middle in world px, so a landscape screen is not bare grid at the sides.
5. **The new pause button** and the music and CRT plates on the pause screen.
6. **Fullscreen in the browser.** A plate on the title, only outside the app, that asks for fullscreen on a tap.
7. **Whole-pixel scaling** (optional). Today a canvas pixel becomes 4 or 5 of the phone's pixels, unevenly, because 1344 is not a multiple of 270. Choosing the canvas width so each canvas pixel is a whole number of screen pixels would make the dither even, at the cost of a world width that varies a little from phone to phone. Hard to see at 486 ppi, so last.

## Open choices for Ryan

- Where a tall screen's extra height goes: half above and half below (recommended), all sky, or all road.
- The system bars: draw under them and hide them during runs (recommended), keep them always, or hide them always.
- On a wide screen, the HUD pinned to the screen's corners (my pick, since the corners are where hands are on a tablet) or kept to the middle 540 px.
- The pause button: the small plate (my pick, it matches the title and garage) or the bold bars.

Not measured: how any of this looks and feels on the phone, the real inset sizes on the Pixel, and the frame rate on a tablet.

The prototype is `nm/fill/` in the session scratchpad (`patch.py` writes the page, `shots.cjs` and `pause.cjs` render it); it is not committed.

Sources:
- https://www.gsmarena.com/google_pixel_11_pro_xl-review-2994.php, https://store.google.com/us/product/pixel_11_pro_specs (search summaries)
- https://gs.statcounter.com/screen-resolution-stats/mobile/worldwide (search summary)
- https://developer.android.com/develop/adaptive-apps/guides/app-orientation-aspect-ratio-resizability, https://android-developers.googleblog.com/2025/01/orientation-and-resizability-changes-in-android-16.html (search summaries)
- https://docs.unity3d.com/Manual/android-large-screen-and-foldable-support.html (search summary)
- https://developer.android.com/develop/ui/views/layout/immersive (search summary)
- https://developer.android.com/guide/topics/display-cutout, https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets (search summaries)
- https://developer.android.com/training/gestures/gesturenav, https://learn.microsoft.com/dotnet/api/android.views.view.systemgestureexclusionrects (search summaries)
- https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html (search summary)
- https://support.google.com/accessibility/android/answer/7101858, https://developer.apple.com/design/tips (search summaries)
- https://caniuse.com/mdn-api_element_requestfullscreen (search summary)
- Phaser 4.2.1 `src/scale/ScaleManager.js` and `src/scale/const/SCALE_MODE_CONST.js`, Capacitor 9.2.0 `SystemBars.java` (read)

## What was built (decision 31)

Ryan took the recommended answer to all four choices: a tall screen's extra height goes half to the sky and half to the road, the bars are hidden during runs, the HUD sits in the corners, and the pause button is the small plate. Proposals 1 to 5 were built; fullscreen in the browser and whole-pixel scaling were not.

- The view. `measure()` works out the view from the window and its safe area: the 540 by 960 box keeps its place in the middle of the safe area, and the window round it is the view (`SCR`, in world px). Rather than switch to `EXPAND`, the game keeps `FIT` and makes its canvas the view's size, so the two have the same shape and FIT fills the window; that leaves one path for the size cap. The canvas grows to at most 1152 by 700 (2304 by 1400 world px), and past that FIT puts bars on the sides or the top and bottom. On a phone shaped like the box nothing moves: every texture, and the playtest's sheets of cars and scenery, match the build before pixel for pixel.
- Following the window. A resize (a rotation, a fold, split screen) or a new safe area refits after 150 ms: a run pauses, and the camera, HUD, menus, vignette and scanlines move. If the view is now wider or taller than the theme's sky, mountains and glow were drawn for, the theme is drawn again at the new size, behind the pause.
- The scene. The sky reaches up past the box in its top colour with stars, the sky, mountains and glow are drawn as wide as the view once it is wider than 540, and the ground, grid, road edges and dashes run to the view's edges. A wide view gets a second band of palm groves and bushes further out. The CRT vignette is stretched to the view's shape: drawn at its old size, it faded the sides of a landscape screen to its darkest tone.
- The HUD sits in the safe area's corners. The garage's top bar and bottom row go to the safe area's edges and its frames half way, and the title's music and CRT plates go to the bottom with the logo half way up; the title's panel and DRIVE stay beside the car.
- The pause button is a 44 px plate with two white bars, in the bevel of the title's plates, with an 84 px square to tap. MUSIC ON and CRT ON left the HUD for the speaker and television plates on the pause screen; M and C still work.
- Android. A small plugin in the app (`NHNative.java`) reports the safe area from the bars and the camera cutout whether or not the bars are showing, so nothing moves when they hide. It hides the bars while a run is on the road, keeping the side edges for steering meanwhile, and hands Back to the page, which pauses a run, resumes a paused one, goes back a screen from the results or the garage, and on the title sends the app to the background. SystemBars' own inset handling is off (`disable` rather than the `css` of proposal 2), since the page reads the insets itself.

Checked in headless Chrome at the Pixel's shape with and without app insets, a 360 by 880 flip phone, a 375 by 667 phone, a tablet both ways up, an open foldable, a 2560 by 1000 window, and a phone turned sideways mid-run and back. There were no page errors; taps on the steering halves, the pause plate and the CRT plate landed after a resize; and with a stand-in for the bridge, Back did the right thing on every screen. The playtest, `perf.cjs` and `traps.cjs` pass, with draw calls, textures and heap in line with the build before. The Android code has not been compiled here, since this Mac has no Java: the GitHub build is its first test, and the phone the first look at the insets, the hidden bars and the edge swipes.

# Pass 18: 25 more themes and 50 more songs

Ryan asked for 50 new songs, unique and dealt to pools by mood, and 25 more levels, keeping what the earlier songs and levels taught, with research on 80s synthwave themes if more ideas were needed (2026-12-21).

## Where the ideas came from

The first 25 themes already use most of the obvious picture: sunsets over a city, palms, a grid floor, a desert, snow, a red planet, an eclipse. The research looked for what else the genre's pictures are made of.

- The look itself is a short list that keeps coming back: low suns and grids out of Tron (1982), the magenta, cyan and sunset orange of Miami Vice, sports cars, palms, VHS sleeves and cassettes ([Wikipedia, Synthwave](https://en.wikipedia.org/wiki/Synthwave); [Joel Chua on the outrun aesthetic](https://medium.com/@cywjoel/outrun-the-aesthetic-deconstructed-dbd3cd8679b7); [TV Tropes, Synthwave](https://www.tvtropes.org/pmwiki/pmwiki.php/MediaNotes/Synthwave); [CARI, Synthwave](https://cari.institute/aesthetics/synthwave)).
- The subgenres each carry a mood and a setting: outrun is the bright night drive, dreamwave is slower (80 to 110 BPM) with lush pads, darksynth leans on 80s horror and John Carpenter's scores, and chillwave is the hazy beach summer ([Producer Hive's subgenre guide](https://producerhive.com/ask-the-hive/synthwave-subgenres-guide/); [Forever Synth, subgenres](https://foreversynth.com/subgenres); [Darksynth](https://www.wikiwand.com/en/articles/Darksynth)).
- Retrofuturism adds places: mall arcades and food courts, Miami and LA beaches, vector graphics, arcade marquees, vaporwave plazas ([Dribbble on 80s graphic design](https://dribbble.com/stories/2022/03/10/80s-graphic-design-trends); [Bandcamp Daily on vaporwave's imagery](https://daily.bandcamp.com/features/vaporwave-iconography-column)).
- The racers themselves went for variety of scenery. OutRun's fifteen stages run from a beach through a canyon, the Alps, wheat fields and an autobahn, and Suzuki set it in Europe for that range ([StrategyWiki](https://strategywiki.org/wiki/Out_Run); [Sega Retro](https://segaretro.org/7003); [Wikipedia, OutRun](https://en.wikipedia.org/wiki/OutRun)). Top Gear 2 has rain, snow, fog and night courses ([Giant Bomb](https://giantbomb.com/wiki/Games/Top_Gear_2)), and Top Gear a rainforest ([Wikipedia, Top Gear](https://en.wikipedia.org/wiki/Top_Gear_(video_game))).
- Album covers read like film posters, arcade flyers and VHS sleeves: night drives, beach sunsets, old science fiction, horror ([PC Gamer on synthwave in games](https://www.pcgamer.com/uk/how-synthwave-music-inspired-games-to-explore-a-past-that-never-existed); [New Retro on designing a synthwave cover](https://newretro.net/blogs/main/designing-a-synthwave-album-cover-from-scratch)).

## The 25 themes

Each takes one picture from that list and one mood for its two songs. In play order: SEAFOAM (Miami pastels, city pop and funk), PHOSPHOR (wireframe mountains, electro), HOLLOW PINES (a horror film's full moon over the pines, darksynth), APRES SKI (snowy peaks at sunset, Italo disco), GUTTER GLOW (a crescent over a tall city in toxic green, cyberpunk noir), SIDE B (a big hazy sun in peach and mint, chillwave), ATTRACT MODE (arcade primaries, chip-flavoured and fast), SINGING DUNE (a crescent over dunes, Phrygian), COUNTDOWN (a ringed planet and aurora over a spaceport, spacesynth), NO TELL INN (a desert motel's red and teal neon, sax noir), CLOUD FOREST (a small moon over green, Latin percussion), MAKEOUT HILL (a city of lights from the hill, power ballads), STAR'S END (a gold eclipse, the big chorus), TOP FUEL (black and orange, hard rock), PERFUME ROAD (lilac fields, dreamwave), DROWNTOWN (a teal moon over drowned towers, slow and wet), CLOVERLEAF (a tall city at sunset, a driving anthem), LAST LANDING (a bleached desert of dead airliners, a western), SNOWBOUND (a small town in snow, bells), BRIMSTONE (a red sun on black, heavy toms), PALM ATRIUM (a teal and pink mall, vaporwave lounge), LANTERN ROW (lanterns under a moon, city pop), SOLSTICE (a sun rolling along the horizon, glassy), BREAKNECK (a red crescent, the hardest and fastest) and HOME STRETCH (dawn over the city, the finale).

Three of them needed something the art could not draw, so `themeArt` gained three options, all drawn once when the theme is first needed: `phase` puts the night side of the moon over the lit sphere for a crescent (GUTTER GLOW, SINGING DUNE, BREAKNECK), `wire` draws a range as neon lines with no lit faces (PHOSPHOR), and `dunes` lets the jitter die away and eases the heights so the ridges roll (SINGING DUNE). Every colour sits in `LEVELS` like the others, with leaf hues kept away from each theme's grid as pass 3 found they must be. Six skies first hid their sun or moon behind a tall skyline (SEAFOAM, GUTTER GLOW, COUNTDOWN, CLOVERLEAF, LANTERN ROW, HOME STRETCH) and were moved up or given a lower city, since the orb carries the beat's pulse.

## The names

Ryan found many of the level names generic (2026-12-21): NEON DUSK, CRIMSON NIGHT, COBALT COAST and the like are a colour and a time of day, and could hang on any theme. He asked for every level to be renamed after research on synthwave and darkwave themes. What the research added to the list above:

- Darkwave and its colder French and Belgian branch, cold wave, are about isolation, loss and the occult, with monochrome and macabre covers; darksynth adds slasher films and dystopian cities by way of John Carpenter's scores and Blade Runner ([Wikipedia, Dark wave](https://en.wikipedia.org/wiki/Dark_wave); [Wikipedia, Cold wave](https://en.wikipedia.org/wiki/Cold_wave_(music)); [Side-Line on darkwave's roots](https://www.side-line.com/how-new-wave-and-post-punk-gave-birth-to-darkwave/); [Bandcamp Daily, scary synth records](https://daily.bandcamp.com/lists/scary-synth-records); [Louder on darksynth](https://loudersound.com/features/resonant-evil-how-synthwave-is-taking-over-the-underground)).
- The 80s neo-noir that synthwave borrows its streets from was drenched in neon or in the orange and pink of Los Angeles and Florida, and Miami Vice took its wet streets and saturated neon from the film Diva ([Movie Jawn on the neo-noir boom](https://moviejawn.com/home/2022/11/15/how-to-start-watching-the-neo-noir-boom-of-1980-1992); [Mirror80, elements of neon noir](https://mirror80.com/2011/10/elements-of-neon-noir/); [the Hollywood Reporter on Diva](https://www.hollywoodreporter.com/movies/movie-features/miami-vice-reboot-diva-it-happened-in-hollywood-1236373818/)).
- Cruising was its own ritual, the old stroll down Main Street done in a car, a long drive with nowhere in particular to go ([Wikipedia, Cruising](https://en.wikipedia.com/wiki/Car_cruising); [Mental Floss on 80s slang](https://www.mentalfloss.com/language/slang/slang-words-1980s-still-use-today)).
- Italo disco and spacesynth sleeves were airbrushed science fiction: outer space, robots, the future ([Dangerous Minds on Italo disco covers](https://dangerousminds.net/comments/futuristic_fantasy_album_artwork_from_the_glossy_world_of_italo_disco_in_th)); vaporwave's mall is the atrium, the fountain and the potted palm, often after closing ([a mallsoft reference](https://chrislemke.github.io/website_designs/examples/Mallsoft.html); [Popular Music on vaporwave and dead malls](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/69219E5A39FAA81223864853F8912910/S0261143017000599a.pdf/vaporwave_or_music_optimised_for_abandoned_malls.pdf)).

So each name is now a place on the drive or a thing in the theme's picture, in the words that world would use: a cruising strip is the MAIN DRAG, a vector screen's glow is PHOSPHOR, an arcade cabinet waiting for a coin is in ATTRACT MODE, a drag strip's fastest class is TOP FUEL, a motel that asks no questions is a NO TELL INN, the deep red under a blood moon is OXBLOOD, the temperature where both scales agree is MINUS FORTY. The rules: no two names share a word; no name is a song's title, since NOW PLAYING sits under the name on the level's banner; no famous film, album, game or brand (UPPER DECK went for the trading card maker), and nothing from OutRun's course map; and at most 12 characters, since 13 ran into the garage's arrows at its 32 px size.

Themes 26 to 50 only ever had their working names, in this pass.

| # | Was | Now | | # | Was | Now |
|---|---|---|---|---|---|---|
| 1 | SUNSET STRIP | MARINA MILE | | 26 | SOUTH BEACH | SEAFOAM |
| 2 | NEON DUSK | VELVET HOUR | | 27 | VECTOR | PHOSPHOR |
| 3 | MIDNIGHT RUN | LONG HAUL | | 28 | WOLF MOON | HOLLOW PINES |
| 4 | ULTRAVIOLET | STROBE ALLEY | | 29 | ALPINE PASS | APRES SKI |
| 5 | DESERT HEAT | COYOTE FLATS | | 30 | ACID RAIN | GUTTER GLOW |
| 6 | ICE CIRCUIT | HOARFROST | | 31 | SUMMER TAPE | SIDE B |
| 7 | RED PLANET | RUST BOWL | | 32 | HIGH SCORE | ATTRACT MODE |
| 8 | EMERALD BAY | REEF BREAK | | 33 | SAND SEA | SINGING DUNE |
| 9 | GOLDEN HOUR | HONEYLIGHT | | 34 | STARPORT | COUNTDOWN |
| 10 | ECLIPSE | DARK NOON | | 35 | NO VACANCY | NO TELL INN |
| 11 | CHROME CITY | ARCOLOGY | | 36 | RAINFOREST | CLOUD FOREST |
| 12 | CRIMSON NIGHT | OXBLOOD | | 37 | LOOKOUT POINT | MAKEOUT HILL |
| 13 | LAGOON | CORAL KEY | | 38 | SUPERNOVA | STAR'S END |
| 14 | POLAR NIGHT | MINUS FORTY | | 39 | DRAG STRIP | TOP FUEL |
| 15 | SYNTH CANYON | ECHO GULCH | | 40 | LAVENDER | PERFUME ROAD |
| 16 | NEBULA | DEEP FIELD | | 41 | SUNKEN CITY | DROWNTOWN |
| 17 | ROSE QUARTZ | LOVELOCK | | 42 | SKYWAY | CLOVERLEAF |
| 18 | STORM FRONT | DOWNBURST | | 43 | BONEYARD | LAST LANDING |
| 19 | COPPER SKY | MOTHER LODE | | 44 | SNOW GLOBE | SNOWBOUND |
| 20 | MAGENTA MILE | MAIN DRAG | | 45 | MAGMA | BRIMSTONE |
| 21 | COBALT COAST | MOONWATER | | 46 | PLAZA | PALM ATRIUM |
| 22 | SOLAR FLARE | SUNSTROKE | | 47 | NIGHT MARKET | LANTERN ROW |
| 23 | VAPOR TRAIL | THIN AIR | | 48 | MIDNIGHT SUN | SOLSTICE |
| 24 | LAST LIGHT | DRIFTWOOD | | 49 | OVERDRIVE | BREAKNECK |
| 25 | NEON HORIZON | PARADE ROUTE | | 50 | DAYBREAK | HOME STRETCH |

## The 50 songs

Two a theme, written the way decision 28's were: the story first, then a form, band, drum machine, groove, pad and room to tell it. They pass the same checks: every strong-beat note on its chord, every bass step on a chord tone, one breakdown, a last section of four bars or more, and no verse or chorus that repeats another song's in any key. The checker found thirteen choruses or verses that repeated an older one (several were the IV V iii vi shape in another key) and each was rewritten with its melody moved to fit. They run 61 to 85 s at 84 to 148 BPM. The secret songs keep their numbers, 65 to 67, and the new ones are 68 to 117.

## Difficulty

The first 25 levels keep their curve exactly. `tests/traps.cjs` has found the tightest spots from level 11 on, nearly all with a truck or a cutter in them, so the next 25 climb slowly and in a straight line from level 25 rather than on along the square root: by level 50 the road starts 0.8 faster (137 MPH against 127), a second hazard in a row is 42% likely against 38%, roadworks 19% against 17.5%, and trucks and cutters a few points more of the traffic. The gap between rows stays at its floor of 6.2 units, which is where `WALL` and `fits()` were tuned.
