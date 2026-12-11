# Bud Light Genius Games

8-bit phone games for the Bud Light NFL brief. Every game is an act of genius you can win.

- Brief: `docs/brief.md`
- Games: `docs/games.md`
- Art prompts: `docs/art-prompts.md`
- Asset checklist: `assets/ASSETS.md`

## Front doors
`games/` is the front doors page: one 21+ gate, then swipe through every game's home screen and tap one to play. The repo root sends you there. Home screens are in `assets/hub/` (Cooler Tetris's is `assets/cooler-tetris/home.png`). A game with no home screen yet shows its name in type. Games not out yet show their week and COMING SOON. The list of games is at the top of the script in `games/index.html`.

## Games
- **Cooler Tetris**: `games/cooler-tetris/`. Playable with drawn stand-ins. Drop the art into `assets/cooler-tetris/` with the names in `assets/ASSETS.md` and it swaps in. Once `cooler-open.png` lands, measure where its floor sits and set `FLOOR` at the top of `game.js`.

## Play
Serve the repo root with any local server, then open `/` for the front doors, or `/games/cooler-tetris/` for the game:

    python3 -m http.server

Drag to move, tap to turn, swipe down to drop. Keyboard: arrows, up turns, space drops.

