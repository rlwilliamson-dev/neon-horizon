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
