# Bud Light Genius Games

8-bit phone games for the Bud Light NFL brief. Every game is an act of genius you can win.

- Brief: `docs/brief.md`
- Games: `docs/games.md`
- Art prompts: `docs/art-prompts.md`
- Asset checklist: `assets/ASSETS.md`

## Games
- **Cooler Tetris**: `games/cooler-tetris/`. Playable with drawn stand-ins. Drop the art into `assets/cooler-tetris/` with the names in `assets/ASSETS.md` and it swaps in. Once `cooler-open.png` lands, measure where its floor sits and set `FLOOR` at the top of `game.js`.

## Play
Serve the repo root with any local server, then open `/games/cooler-tetris/`:

    python3 -m http.server

Drag to move, tap to turn, swipe down to drop. Keyboard: arrows, up turns, space drops.

