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

## wind-break/
- [ ] tailgate-bg.png
- [ ] case.png
- [ ] grill.png (flame strip: tall, flicker, bent, out)
- [ ] win-wind.png

## fridge-stack/
- [ ] fridge-bg.png
- [ ] can-side.png
- [ ] win-fridge.png

## can-toss/
Raw files go in `raw/`. `python3 tools/toss_art.py` trims and cuts them.
- [x] can.png (the Bud Light can, from shared/raw/can-0.png)
- [x] brand/bl-nfl-lockup.png (from Kick the Can. NFL marks: see games/can-toss/brand.js)
- [x] brand/nfl-shield.png (cut from the lockup, for the TV score bug)
- [x] raw/logo.png (BEER ME lockup)
- [x] raw/words.png (call-outs, cut into word-*.png)
- [x] raw/home.png (the front door)
- [x] raw/yard.png (the yard, saved as backyard-bg.png)
- [x] raw/crew-sit.png, raw/crew-stand.png (the crew, cut into crew-*-wait.png and crew-*-got.png)
- [x] raw/props.png (cut into prop-*.png)
- [x] raw/dog.png (dog-0.png, dog-1.png)
- [x] dog-can-*.png (the dog with the stolen can, made by tools/toss_dog.py)
- [x] raw/hand.png (your hand and the can)
- [x] raw/crew-picnic.png, raw/crew-more.png (crew-picnic1, crew-picnic2, crew-hammock, crew-neighbor, -wait and -got each)
- [x] raw/crowd-football.png (crowd-thrower-0/1/2, crowd-receiver-0/1)
- [x] raw/props2.png (prop-table, prop-sprinkler, prop-football, flag-0/1/2)
- [x] raw/fx.png (smoke-0/1/2, spray-0/1/2)
- [x] raw/word-football.png (the HIT THE FOOTBALL! call-out)
- [x] music.mp3 (made by tools/chiptunes.py: original grungy tailgate rock, 58 s loop)

## hub/
Home screens for the front doors page. Prompts in `docs/art-prompts.md`.
- [x] kick-the-can.png (Kick the Can's title screen)
- [x] seat-upgrade.png
- [ ] quick-chill.png
- [ ] wind-break.png
- [ ] fridge-stack.png
