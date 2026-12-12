# Assets

Drop files into the matching folder with these exact names. Prompts are in `docs/art-prompts.md`.
Missing files get a placeholder in code.

Originals go in `raw/` inside each folder. For Cooler Tetris, run `python3 tools/cooler_art.py` to trim, size and line them up for the game.

## shared/
- [ ] player.png
- [ ] fans.png
- [ ] can.png
- [ ] endcard-bg.png
- [ ] bl-nfl-lockup.png (from Kick the Can)

## cooler-tetris/
- [x] logo.png (COOLER TETRIS lockup)
- [x] home.png (home screen, the front door)
- [ ] words.png (call-outs, cut into word-*.png)
- [x] cooler-open.png
- [x] cooler-lid.png
- [x] piece-can.png
- [x] piece-can-warm.png
- [x] piece-can-cold.png
- [x] piece-ice.png
- [x] piece-brats.png
- [x] piece-dip.png
- [x] piece-buns.png
- [x] cooler-states.png
- [x] kickoff-cold.png (built from the Kick the Can catch hand and can)
- [ ] kickoff-warm.png (not needed: warm cans flash in the cooler)
- [x] lot-bg.png

## seat-upgrade/
Raw sheets go in `raw/`. `python3 tools/seat_art.py` cuts them into frames.
- [x] raw/player.png (walk strip, cut to player-0..5)
- [x] raw/fans.png, raw/fans2.png (3 rowdy fans each: sit, stand, away)
- [x] raw/usher.png (3 poses, cut to usher-0..2)
- [x] raw/binoculars.png (him in the top row, glasses up: title screen)
- [x] raw/caught.png
- [x] raw/fans-side.png, fans-side2.png, fans-side3.png (12 fans in profile for the stairs, sit and cheer, cut to fan-N-side-*)
- [x] raw/win-50.png
- [x] stands-bg.png
- [x] aisle-bg.png

## shared/
- [x] raw/endcard-bg.png (the stadium at night behind GENIUS on every end card)
- [x] raw/cans.png

## quick-chill/
- [ ] tub-bg.png
- [ ] cans-chill.png (warm to frosted strip)
- [ ] salt.png
- [ ] win-chill.png

## can-shuffle/
- [ ] table-bg.png
- [ ] hands.png
- [ ] marker.png
- [ ] win-shuffle.png

## one-trip/
- [ ] kitchen-bg.png
- [ ] carrier.png (walk strip, arms full)
- [ ] obstacles.png (dog, doorway, toy)
- [ ] win-trip.png

## hub/
Home screens for the front doors page. Prompts in `docs/art-prompts.md`.
- [x] kick-the-can.png (Kick the Can's title screen)
- [x] seat-upgrade.png
- [ ] quick-chill.png
- [ ] can-shuffle.png
- [ ] one-trip.png
