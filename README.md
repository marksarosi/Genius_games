# Bud Light Genius Games

8-bit phone games for the Bud Light NFL brief. Every game is an act of genius you can win.

- Brief: `docs/brief.md`
- Games: `docs/games.md`
- Art prompts: `docs/art-prompts.md`
- Asset checklist: `assets/ASSETS.md`

## CAN GAMES landing
`index.html` at the repo root is the landing page: Mark's bathroom stall scene, with the games playing on the phone's screen. One 21+ gate, then swipe (or tap the arrows) to change game on the phone, and tap to pick: the screen comes up to full size and the game starts.

- The scene and its pieces come from `assets/hub/raw/landing.png` via `python3 tools/landing_art.py`: the scene, the fingers that sit over the screen, and the CAN GAMES screen straightened as the first slide. If the scene changes, set the screen's four corners at the top of that script and in `LAND` in `index.html`.
- Each game's home screen shows on the phone. They live in `assets/hub/` (Cooler Tetris's is `assets/cooler-tetris/home.png`). A game with no home screen yet shows its name in type. Games not out yet show their week and COMING SOON.
- Kick the Can lives on its own site (ktk.sarosi.wtf). CAN GAMES opens it with `?from=cangames`, which skips its 21+ gate and shows its back button.
- The list of games is at the top of the script in `index.html`.

## Games
- **Cooler Tetris**: `games/cooler-tetris/`. Playable with drawn stand-ins. Drop the art into `assets/cooler-tetris/` with the names in `assets/ASSETS.md` and it swaps in. Once `cooler-open.png` lands, measure where its floor sits and set `FLOOR` at the top of `game.js`.

- **Beer Me** (prototype, was Can Toss): `games/can-toss/`. Toss the crew a can from your chair. Pull back on the can and let go. Real NFL marks for now, all in `games/can-toss/brand.js`: set `NFL: false` to take them out. Art prompts in `docs/art-prompts.md`, then `python3 tools/toss_art.py`.

## Play
Serve the repo root with any local server, then open `/` for the front doors, or `/games/cooler-tetris/` for the game:

    python3 -m http.server

Drag to move, tap to turn, swipe down to drop. Keyboard: arrows, up turns, space drops.

