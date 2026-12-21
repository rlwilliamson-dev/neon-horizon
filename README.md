# Neon Horizon

A casual 80s synthwave driving game by OVERSCAN, for a minute or two while you wait. Drive toward a neon skyline under a striped sun or a moon, switch between three lanes to dodge cones, barricades, traffic and trucks, and grab cassette tapes for combos and shield repairs. Each level lasts as long as its song and ends at a finish gate, with a star for each goal you meet: finish, take half the tapes, take no hits. Three hits and you're wrecked and retry that level.

Fifty themes make a lap. Clear the last one and the credits roll, then you go round again a little faster. There are seven cars (six unlock with stars), a garage to replay any level you've opened, missions that raise your driver rank, and 114 songs played live by a small Web Audio synth band, two to four written for each theme. Three secret songs are hidden in the game as well.

## Play

In a browser:

```bash
python3 serve.py
# then open the address it prints, on the Mac or on a phone on the same wifi
```

On Android, download the APK from the latest release on GitHub and open it. A new release installs over the old one and keeps your stars.

Swipe or tap left and right to steer (arrow keys or A and D on a keyboard). P or Esc pauses, M toggles the music and C the CRT filter.

## How it's built

Phaser 4.2.1 in one `index.html`, with no image or audio files: the art is drawn on canvas at startup and pixelized, the cars are low-poly 3D models rendered to sprites, and the music is synthesized. The Android app is the same page wrapped with Capacitor (`npm run android` builds `www/` and syncs it), and a GitHub Actions workflow builds and signs the APK for each `v*` tag.

## Tests

```bash
cd tests && npm install && npx playwright install chromium   # first time
node playtest.cjs     # screenshots to tests/shots/
node perf.cjs         # frame rate, draw calls and memory, as an Android phone
node traps.cjs        # no unavoidable hits
node music.cjs 0 1-3  # render songs to WAV
node firefox.cjs      # audio in Firefox
```
