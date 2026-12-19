# Neon Horizon

A casual 80s synthwave driving game, for a minute or two while you wait. Drive toward a neon skyline under a striped sun or a moon, switch between three lanes to dodge cones, barriers, traffic and trucks, and grab cassette tapes for combos and shield repairs. Each level ends at a finish gate with one to three stars; three hits and you are wrecked and retry that level.

25 themes, six cars that unlock with stars, a garage to replay any level you have opened, and 64 synthwave songs played live by a little Web Audio synth band, each theme with its own. There are three secret songs too.

## Play

In a browser:

```bash
python3 serve.py
# then open the address it prints, on the Mac or on a phone on the same wifi
```

On Android: download the APK from the latest release on GitHub and open it. A new release installs over the old one and keeps your stars.

Controls: swipe or tap left and right to steer (arrow keys or A and D on a keyboard). P or Esc pauses, M toggles music, C toggles the CRT filter.

## How it is built

Phaser 4.2.1 in one `index.html`, with no image or audio files: the art is drawn on canvas at startup and pixelized, the cars are low-poly 3D models rendered to sprites, and the music is synthesized. The Android app is the same page wrapped with Capacitor; a GitHub Actions workflow builds it for each `v*` tag. `CLAUDE.md` has the architecture and the decisions behind it, and `docs/research.md` the research.

## Tests

```bash
cd tests && npm install && npx playwright install chromium   # first time
node playtest.cjs     # screenshots to tests/shots/
node music.cjs 0 1-3  # render songs to WAV
node firefox.cjs      # audio in Firefox
node traps.cjs        # no unavoidable hits
```
