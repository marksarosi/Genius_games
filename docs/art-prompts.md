# Art prompts

Paste the style line at the start of every prompt.

## Style line (sprites)
```
8-bit pixel art video game sprite, chunky visible pixels, hard edges, no anti-aliasing, limited palette of royal blue, navy, white, silver, grass green, skin tones. No text, no letters. Single object centered, isolated on a flat solid magenta background (#FF00FF), no shadow on the background.
```

## Style line (backgrounds)
```
8-bit pixel art video game background, chunky visible pixels, limited palette of royal blue, navy, white, silver, grass green. Vertical phone screen, 9:19.5 portrait. No text, no letters, no people unless described.
```

## Tips
- Generate the player first. Upload him as a reference image for every prompt he's in.
- Upload a real Bud Light can photo as a reference for can prompts.
- If a sprite sheet comes back uneven, keep the best single frame.
- Save with the file names in `assets/ASSETS.md`.

---

## Shared

**player.png**
```
[sprite style] A generic football fan, early 30s, navy and white football jersey with no logo, jeans, sneakers, holding nothing. Full body, standing, facing forward. Side by side on the same sheet: standing pose, 4-frame walk cycle seen from the side, and a frozen mid-step pose with arms tight to the body like he's trying not to be seen.
```

Two sheets, 3 fans each, so the crowd has 6. The game draws the seats, so the fans come with no chair.

**fans.png (rowdy, sheet 1)**
Attach the old fans.png (for scale and style only) and player.png.
```
[sprite style] Sprite sheet of 3 rowdy NFL superfans in blue, white and silver, no team logos, no letters. One fan per row, 3 rows. Each fan shown 3 ways side by side, evenly spaced, same size: 1. sitting (no chair, no seat, nothing under them: the game draws the stadium seat), 2. standing up and cheering, arms in the air, mouth open yelling, 3. walking away from the viewer, back view.
Fan 1: big guy, shirtless, chest and belly painted royal blue, blue and silver face paint, blue knit beanie.
Fan 2: woman with a huge curly blue and silver wig, face paint stripes under her eyes, holding a giant blue foam finger.
Fan 3: older guy with a big gray beard, silver helmet with horns, blue jersey, swinging a white rally towel over his head.
Chunky pixels, same scale for all fans, front view, full body head to toe.
```

**fans2.png (rowdy, sheet 2)**
Attach the old fans.png (for scale and style only) and player.png.
```
[sprite style] Sprite sheet of 3 rowdy NFL superfans in blue, white and silver, no team logos, no letters. One fan per row, 3 rows. Each fan shown 3 ways side by side, evenly spaced, same size: 1. sitting (no chair, no seat, nothing under them: the game draws the stadium seat), 2. standing up and cheering, arms in the air, mouth open yelling, 3. walking away from the viewer, back view.
Fan 1: young guy in a blue jersey and a fuzzy blue and white hat shaped like a football, sunglasses at night.
Fan 2: woman in an oversized silver jersey, blue cowboy hat, blue lipstick, blowing a white plastic horn.
Fan 3: skinny dad in a blue puffer vest, a white foam hat shaped like a wedge, binoculars around his neck, clapping a pair of blue thundersticks.
Chunky pixels, same scale for all fans, front view, full body head to toe.
```


**can.png**
```
[sprite style] A Bud Light beer can, standing upright, front label facing the viewer, slight shine on the aluminum. Match the reference can. Drawn three times side by side: large, medium, small.
```

**endcard-bg.png**
```
[background style] Dark navy brick wall at night, empty, soft blue glow in the center like a neon sign is about to be hung there. Empty space in the middle third.
```

---

## Cooler Tetris

**How to run these**
- Do all of them in **one ChatGPT chat**, so the style stays the same.
- Attach these from Kick the Can to the first message: the **title screen** (`art/mock/title.png`) and the **can** (`public/art/can-0.png`). Attach them again if it starts to drift.
- Paste **Style** once at the top of the chat. Then send each prompt on its own.
- "Transparent" means a PNG with a see-through background. If it comes back on black, white or a checkerboard, reply: *"Same image, transparent background PNG."* Flat magenta (#FF00FF) also works. The code keys it out.
- Save with the file names below into `assets/cooler-tetris/`.

**Style (paste first)**

> We're making art for a mobile game in the exact style of the attached images: high-detail 16-bit pixel art, like a premium modern retro sports game. Chunky, visible square pixels, crisp edges, dark outlines, rich shading with highlights, no blur, no smooth gradients. Night palette: deep navy (#00083f), royal blue (#1238e8), cyan-blue highlights, white, silver, warm floodlight glow from above. The game is a packing puzzle: a cooler seen from above, and things packed into it. Camera for every item: overhead, looking almost straight down, tilted just enough that you see a thin sliver of each object's side at the bottom edge. Light from the top left. Every image must match this camera, light and pixel size so the pieces sit together in one grid. Never add text, logos, UI or watermarks unless I ask.

**cooler-open.png** (the board, the most important one)
> Portrait 1024x1536. A big white and royal blue picnic cooler, open, lid off, sitting on dark asphalt in a stadium parking lot at night. Overhead camera. The cooler fills most of the image. Thick white molded rim with highlights, royal blue outer shell, navy side handles, a thin band of the inner back wall visible at the top. The inside floor is one flat, empty, evenly lit rectangle of pale blue-white plastic, exactly 3 wide by 4 tall, perfectly straight edges. Nothing on the floor. I will place items on it in a grid.

**cooler-lid.png** (transparent)
> Portrait 1024x1536, transparent background. The lid of the same cooler, seen from directly above, same size and outline as the cooler in cooler-open.png. White molded top, royal blue trim band across the middle, four round cup holders in the corners, a latch at the front. No text.

**piece-can.png** (transparent)
> Square 512x512, transparent background. The attached Bud Light can, standing up, seen from above with our overhead camera: the round silver top with the pull tab fills most of the image, and a thin sliver of the royal blue can shows below it. Fills the square with a little space around it. No shadow.

**piece-can-cold.png** (transparent)
> Same image as piece-can.png, same size and position, but ice cold: frost on the rim and the blue sliver, small white sparkle pixels, a few ice chips on top.

**piece-can-warm.png** (transparent)
> Same image as piece-can.png, same size and position, but warm: dull, sweating, beads of water on the top, a faint orange glow on the rim. No frost.

**piece-ice.png** (transparent)
> Square 1024x1024, transparent background. A clear plastic bag of ice cubes, overhead camera, square, filling the image edge to edge. Cubes catch cyan and white highlights, a shine running across the plastic, the bag tied in a knot at the top right corner. No text on the bag.

**piece-brats.png** (transparent)
> Landscape 1024x512, exactly twice as wide as tall, transparent background. A rectangular foil tray of grilled bratwurst, overhead camera, filling the image edge to edge. Crimped silver foil rim, a row of glossy brats with dark grill marks.

**piece-dip.png** (transparent)
> Square 512x512, transparent background. A round tub of queso dip, overhead camera, clear lid on, orange queso visible through it, a sliver of white tub showing below. Fills the square with a little space around it.

**piece-buns.png** (transparent)
> Landscape 1536x512, exactly three times as wide as tall, transparent background. A bag of hot dog buns, overhead camera, filling the image edge to edge: golden buns side by side in clear crinkled plastic, a blue twist tie at the right end. No text on the bag.

**cooler-states.png** (transparent)
> Landscape 1536x768, transparent background. The same cooler, now seen from the side, low camera, floodlight from above. Drawn twice side by side, same size, same position in each half. Left: lid shut tight and flush, latched. Right: lid propped open on a crooked angle, a bag of buns and a can sticking out under it.

**kickoff-cold.png** (transparent)
> Portrait 1024x1536, transparent background. A hand reaching up out of a cooler full of ice, holding the attached Bud Light can, frosted, ice chips falling off it, cold mist. Arm in a navy jersey sleeve. Low camera, can in the top half.

**kickoff-warm.png** (transparent)
> Same image as kickoff-cold.png, same size, same arm and position, but the can is warm and sweating, no ice, no mist, the hand holding it limp and tilted.

**lot-bg.png**
> Portrait 1024x1536. Overhead view of a stadium parking lot at night: dark navy-grey asphalt with texture and a few cracks, faded white parking lines, a strip of grass and curb along the top with the glow of stadium lights spilling onto it, the tailgate of a navy pickup truck along the bottom edge. The middle of the image is plain asphalt, nothing on it. No people, no text.

**logo.png** (the title lockup, transparent)
> New chat is fine for this one. Attach the Kick the Can title screen. Landscape 1536x1024, **transparent background**. A game title lockup that reads **COOLER TETRIS**, in the exact lettering of "KICK THE CAN" on the attached title screen: chunky italic slab letters, white face, deep royal blue 3D extrusion going down and to the right, dark navy outline, same pixel size. COOLER on the top line, TETRIS on the bottom line, the same size. Make it cold: frost along the top edges of the letters, a few icicles hanging off the bottom of TETRIS, two or three ice cubes and a Bud Light can top tumbling around the words. Spell it exactly as written. Nothing else in the image.

**words.png** (the call-outs, transparent)
> Same chat as logo.png. Portrait 1024x1536, **transparent background**. Big game call-outs in the exact lettering of the COOLER TETRIS lockup: chunky italic slab letters, white face, deep royal blue 3D extrusion, dark navy outline. One per row, centered, lots of empty space between rows, in this order:
> LID SHUT!
> LID WON'T SHUT!
> KICKOFF! (with frost on the letters, like the lockup)
> WARM CAN! (orange face instead of white, with sweat drops)
> WARM CANS! (orange face instead of white, with sweat drops)
> Spell every word exactly as written.

Save them as `assets/cooler-tetris/raw/logo.png` and `raw/words.png`, then run `python3 tools/cooler_art.py`. It cuts words.png into one file per call-out.

**Checks before you send them**
- Pixels the same size across all of them (zoom in and compare)
- Pieces fill their image edge to edge at the exact shape asked: can and dip 1x1, ice 2x2, brats 2x1, buns 3x1
- Cooler floor empty
- Transparent where it says transparent

---

## Seat Upgrade

Attach `assets/seat-upgrade/raw/player.png` to every prompt he's in, and `raw/fans.png` for anything with crowd. Save into `assets/seat-upgrade/raw/` for sprites, `assets/seat-upgrade/` for backgrounds.

**stands-bg.png** (behind the title, the binoculars and the win screen)
```
[background style] Night. View from the very top row of the upper deck of a football stadium, looking out over the bowl. Top half: dark navy night sky, stadium light towers glowing white. Bottom half: the far side of the stadium as rows of tiny blue seats and crowd dots, the green field a thin bright strip. Dark and quiet enough that white and yellow pixel text reads clearly over it. No text.
```

**aisle-bg.png** (behind the sneak)
```
[background style] Night. Side view inside a stadium lower bowl: a long concrete stair aisle running diagonally from upper left down to lower right, blue seat backs along each step, crowd as dim pixel shapes in the rows behind, stadium lights glowing at the top, a strip of green field at the bottom right. Mostly dark navy and royal blue so sprites read on top. No text, no signs.
```

**binoculars.png** (the guy holding binoculars, on the title screen)
```
[sprite style] The football fan from the attached image, sitting in a cheap upper deck stadium seat, seen from behind and slightly to the side, raising a pair of black binoculars to his eyes, leaning forward, elbows up. Same outfit, same pixel style and scale as the attachment.
```

**usher.png** (one strip, 3 poses, cut into usher-0..2)
```
[sprite style] A stadium usher in a bright yellow vest, navy pants and navy cap, holding a flashlight. Side view facing left. 3 poses side by side, evenly spaced, same size: 1. back turned, looking down the stairs away from the viewer. 2. head turned over his shoulder, suspicious. 3. turned fully around, flashlight raised and pointed straight up the stairs. Match the pixel style and scale of the attached fan.
```

**caught.png**
```
[sprite style] Side view. The usher in the yellow vest walking the football fan from the attached image back up the stairs by the elbow. The fan looks down, beaten. The usher points up with his flashlight.
```

**win-50.png**
```
[sprite style] The football fan from the attached image sitting in a front row stadium seat, feet up on the railing, hands behind his head, a Bud Light can in the cup holder. A strip of green field and a white 50 yard line painted on the grass in front of him (no numbers).
```

---

## Quick Chill

**tub-bg.png**
```
[background style] Top-down view into a big metal tub full of ice cubes and water on a tailgate table at night, stadium lights glowing past the edge, empty space in the middle of the ice for cans.
```

**cans-chill.png**
```
[sprite style] A horizontal strip of 4 frames of the same Bud Light can seen from above at a slight angle: warm and plain, a little frost, half frosted, fully frosted with cold mist. Same size and position in every frame.
```

**salt.png**
```
[sprite style] A round blue salt canister tipped over, salt pouring out in a pixel stream.
```

**win-chill.png**
```
[sprite style] Hands lifting a frosted Bud Light can out of an ice tub, cold mist coming off it, the crew cheering behind at a tailgate.
```

---

## Wind Break

**tailgate-bg.png**
```
[background style] Side view of a stadium parking lot tailgate at night, wind blowing: a flag snapping, a paper plate tumbling, tents leaning. Flat asphalt at the bottom with empty space on the left for a grill and a stack of cases.
```

**case.png**
```
[sprite style] One closed Bud Light case box seen straight from the side, wide and flat, blue with white logo.
```

**grill.png**
```
[sprite style] A horizontal strip of 4 frames of the same small charcoal grill from the side: flame standing tall and straight, flame flickering, flame bent hard sideways by wind, flame out with a puff of smoke. Same size and position in every frame.
```

**win-wind.png**
```
[sprite style] A tall wall of stacked Bud Light cases at a windy tailgate, a grill behind it with a tall steady flame and burgers sizzling, the crew high fiving.
```

---

## Fridge Stack

**fridge-bg.png**
```
[background style] Straight-on view into an open fridge with one empty shelf in the middle and its light glowing, condiments in the door, a kitchen at night around it.
```

**can-side.png**
```
[sprite style] One Bud Light can lying on its side, seen straight on from the end so it reads as a circle with the top rim and tab showing, plus one frame of it seen from the side. Two frames in a row.
```

**win-fridge.png**
```
[sprite style] An open fridge packed with a neat pyramid of Bud Light cans on their sides, filling the shelf edge to edge, the fridge light glowing.
```

---

## Beer Me (prototype, was Can Toss)

The game runs on drawn stand-ins: the crew, the couch, the grill, the yard. It already uses the real Bud Light can (`assets/can-toss/can.png`) and the Bud Light + NFL lockup from Kick the Can. These three are what's missing.

**How to run these**
- One ChatGPT chat for all three. Attach the **Kick the Can title screen** and the **Cooler Tetris home screen** to the first message.
- Save them as `assets/can-toss/raw/logo.png`, `raw/words.png` and `raw/home.png`, then run `python3 tools/toss_art.py`. It trims the lockup, cuts words.png into one file per call-out and sizes the home screen. The game picks them up on its own.

**logo.png** (the title lockup, transparent)
> Landscape 1536x1024, **transparent background**. A game title lockup that reads **BEER ME**, in the exact lettering of "KICK THE CAN" on the attached title screen: chunky italic slab letters, white face, deep royal blue 3D extrusion going down and to the right, dark navy outline, same pixel size. BEER on the top line, ME on the bottom line, the same size. One blue Bud Light can flying in an arc over the words, with three short motion lines behind it. Spell it exactly as written. Nothing else in the image.

**words.png** (the call-outs, transparent)
> Same chat. Portrait 1024x1536, **transparent background**. Big game call-outs in the exact lettering of the BEER ME lockup: chunky italic slab letters, white face, deep royal blue 3D extrusion, dark navy outline. One per row, centered, lots of empty space between rows, in this order:
> CAUGHT IT!
> BANK SHOT!
> DOWNTOWN!
> IN THE GRASS!
> THE DOG GOT IT!
> OVER THE FENCE!
> GOT ONE ALREADY!
> WIDE!
> The first three have a white face. The last five have a pale grey face, no shine. Spell every word exactly as written.

**home.png** (the front door)
> Make a mobile game home screen in the exact style and layout of the two attached images: high-detail 16-bit pixel art, chunky visible pixels, night palette of deep navy, royal blue, white, silver and warm string-light glow. Portrait 941x1672. Top: the Bud Light + NFL lockup and the word PRESENTS, exactly as in the attachments. Below it: BEER ME in the same chunky italic slab lettering with the deep blue 3D extrusion. Hero scene: a backyard at night on gameday. A TV on the back fence showing a football game, string lights overhead, a blue couch dragged out onto the striped lawn with two friends on it, a buddy at a smoking grill, all of them with their hands up. In the front, seen from behind, a guy in a lawn chair with a blue cooler at his feet, one Bud Light can mid-air in an arc from his hand toward the couch. At the very bottom: a big yellow pixel button with dark navy text TAP TO TOSS. Spell every word exactly as I write it. No other text.

**home.png, second pass** (the current one. Attach the first home.png, crew-sit.png and crew-stand.png)
> Edit the first attached image, our mobile game home screen. Portrait 941x1672, full bleed. Keep everything exactly as it is: the lockup, PRESENTS, the BEER ME lettering, the night backyard, string lights, TV, couch, grill, lawn chair, the cooler, the flying can with its label, and the yellow TAP TO TOSS button, all in the same places and the same pixel art style. Change only the people: swap them for the rowdy football fans in the other two attached sheets, same faces, outfits and jersey numbers. On the couch: number 17 and number 88. At the grill: number 72. Standing by the fence on the right: number 21. In the front lawn chair, seen from behind, tossing the can: number 54. The friends all have arms up, hands open, yelling for a can. All are clearly adults. Nobody is drinking. No other logos or text, plain sneakers.

It came back 981x1602, so plain night sky was added on top to reach 941x1672 without squashing it.

**Checks**
- The can in the air reads at phone size, and every hand in the scene is open and up.
- Nobody is drinking. Cans are held or in the air, never at a mouth.
- The button matches the Kick the Can button: same yellow, same height.

### In play: the yard, the crew, the props

These replace the drawn stand-ins. Any that are missing fall back to the stand-in, so they can go in one at a time.

**How to run these**
- A new ChatGPT chat. Attach the **BEER ME home screen** (`assets/can-toss/raw/home.png`) and the **Kick the Can title screen** to every message. The crew are the same people as on the home screen.
- Save into `assets/can-toss/raw/` with the names below, then run `python3 tools/toss_art.py`.

**yard.png** (the background. Also attach a flat color layout guide: navy sky, brown fence, striped lawn, grey patio)
> Make the empty in-game background for this phone game, in the exact style of the attached home screen: high-detail 16-bit pixel art, chunky visible pixels, the same backyard at night. The flat color picture is a layout guide: keep its exact proportions and keep the edges at the same heights. Navy = night sky with a few stars, dark trees and rooftops, a soft stadium glow on the horizon, and warm string lights strung across. Brown = a low wooden fence running straight across the full width. Green = one big open lawn, mowed in straight horizontal stripes of light and dark green that get wider toward the viewer. Grey = a strip of dark blue-grey stone patio along the bottom. Seen from a high deck, looking down the yard. The lawn must be completely empty: no people, no furniture, no TV, no grill, no cooler, no cans, no house in front of the fence. No text. Tall portrait, 9:19.5, full-bleed.

**The fans** (every sheet below is transparent, and each one attaches the earlier sheets so the people match)

Shared style text: Sprite sheet, transparent background, exact style of the attached pictures: high-detail 16-bit pixel art, chunky visible pixels, dark outlines. Real, rowdy football fans at a backyard watch party, clearly adults in their late 20s to 60s. Royal blue and white fan gear: jerseys, face paint, eye black, beads, scarves, backward caps. Same size, lots of empty space between everything, nothing cropped. Nobody is drinking. No team logos, no brand marks on clothes or shoes, no text apart from jersey numbers and the Bud Light can. Left pose: both arms straight up, hands open and empty, yelling. Right pose: one arm straight up holding a blue Bud Light can, the other fist pumped.

- **crew-sit.png** (portrait 1024x1536, 3 rows, seated with nothing under them): a burly bearded guy, half his face painted blue, beads, number 54 tank top, camo shorts. A guy with a mustache, eye black, backward cap, number 17 jersey over a hoodie, striped scarf. A woman with curly hair up, bandana, number 88 jersey, ripped jeans, foam finger in the left pose.
- **crew-stand.png** (square, 2 rows, standing): the grill guy, beard, backward cap, sunglasses on his head, number 72 jersey, navy apron. A woman with long braids, eye black, varsity jacket, number 21 shirt, football necklace.
- **crew-picnic.png** (square, 2 rows, seated): a guy in his 60s with a silver mullet and mustache, aviators, shiny blue jacket, cutoff jeans. A shirtless guy with a blue and white wig, body paint with a big 1, striped overalls.
- **crew-more.png** (square, 2 rows): a long-haired guy in sunglasses and a number 12 jersey, lying in a striped hammock with its stand. The neighbor, waist up: a rival fan in red, bald, grey beard, face paint, number 99, red and white scarf.
- **crowd-football.png** (square, 2 rows): a woman in a number 7 jersey throwing a football to the right, wind-up with the ball, then follow-through. A big guy in a knit hat and number 33 jersey facing left, hands out, then hugging the ball.

The cutter cleans the stripes off the sneakers, and makes `crowd-thrower-2.png`, the thrower with empty hands.

**props.png** (transparent)
> Sprite sheet, transparent background, exact style of the attached home screen. 6 objects in a grid, 2 columns and 3 rows, seen from the front and slightly above, lots of empty space between them, no people, no ground, no shadows. Row 1 left: the blue couch from the home screen, empty. Row 1 right: the blue and white webbed lawn chair, empty, front view. Row 2 left: the round charcoal grill with burgers on it, no smoke. Row 2 right: the blue Bud Light cooler with a white lid, closed. Row 3 left: the same blue cooler with no lid, open at the top, full of ice, no cans, front view. Row 3 right: a big flat TV on two thin legs, front view, the screen a flat plain black rectangle. No text apart from the Bud Light logo on the two coolers.

**dog.png** (transparent)
> Sprite sheet, transparent background, same style. One golden retriever with a blue bandana, running to the right, side view, nothing in its mouth. 2 frames side by side in one row, same size, lots of empty space between them: 1. running, legs stretched out. 2. running, legs gathered under. Full body, nothing cropped. No ground, no shadow, no text.

ChatGPT won't draw a dog with a beer can in its mouth. So `python3 tools/toss_dog.py` paints our can into the mouth of our dog (dog-can-*.png). Run it after toss_art.py.

**hand.png** (transparent)
> One sprite, transparent background, same style. First person view: your own right hand and forearm, reaching in from the bottom right corner, holding an upright blue Bud Light can in the fist, label facing the viewer, fingers wrapped round the can from the right. Royal blue hoodie sleeve with two white stripes. The forearm runs diagonally down to the bottom right corner and is cut off by the edge of the picture. Nothing else. No text apart from the can label.

### In play: obstacles and the bigger crowd

These come from `raw/crew-picnic.png`, `raw/crew-more.png`, `raw/crowd-football.png`, `raw/props2.png` (two rows: table, sprinkler, football, then the flag limp, in a breeze, straight out), `raw/fx.png` (two rows: smoke small, medium, large, then the water jet low, medium, high) and `raw/word-football.png` (HIT THE FOOTBALL! in the pale grey lettering of words.png). `tools/toss_art.py` cuts them, and takes the painted pole off the flag.

The game already draws stand-ins for all of these, so each file can land on its own. Everything goes in `assets/can-toss/`, transparent PNG, cut tight to the sprite. Sizes are a guide: the game scales by the size in meters below, so the shape matters more than the pixel count.

**Catchers** (same rules as the crew: `-wait` has both hands up and empty, `-got` holds up one blue Bud Light can. Both poses the same height, feet at the bottom center)
- `crew-picnic1-wait.png`, `crew-picnic1-got.png`: seated, no bench (the table hides the legs). About 300x450. Drawn 1.95 m tall.
- `crew-picnic2-wait.png`, `crew-picnic2-got.png`: the same, a different person.
- `crew-hammock-wait.png`, `crew-hammock-got.png`: lying in a hammock with its stand, one arm up. Landscape, about 600x300. Drawn 2.7 m wide.
- `crew-neighbor-wait.png`, `crew-neighbor-got.png`: waist up, leaning over a fence (no fence in the picture). About 300x300. Drawn 1.35 m tall, and the bottom is hidden behind the fence.

**The football toss** (two adults, never kids. Full body, standing, about 300x600, drawn 2.2 m tall)
- `crowd-thrower-0.png` holding the ball, `crowd-thrower-1.png` just threw it, `crowd-thrower-2.png` waiting, hands empty. Stands on the left, faces right.
- `crowd-receiver-0.png` waiting, hands empty, `crowd-receiver-1.png` holding the ball. Stands on the right, faces left.
- `prop-football.png`: just the ball, side on. About 120x76.

**Props**
- `prop-table.png`: picnic table with its front bench, front view. About 600x300. Drawn 2.2 m wide.
- `prop-sprinkler.png`: the sprinkler base on its own, no water. About 160x120. Drawn .45 m wide.

**Wind flag** (blowing to the right. The game flips it for left)
- `flag-0.png` limp, hanging down. `flag-1.png` a breeze. `flag-2.png` straight out. About 240x160, the pole end on the left edge. No pole: the game draws it.

**Effects**
- `smoke-0.png`, `smoke-1.png`, `smoke-2.png`: a thick grey cloud of grill smoke, three frames of it rolling. About 500x350. Drawn 3 m wide.
- `spray-0.png`, `spray-1.png`, `spray-2.png`: a sprinkler jet fanning out to the right, starting at the bottom left corner. About 400x260. The game stretches it to where the water lands and flips it for left.

## Front doors

Every game gets a home screen. The front doors page (`games/`) lets you swipe through them and tap one to play. Kick the Can's title screen and the Cooler Tetris home screen set the pattern: the Bud Light + NFL presents lockup at the top, the game's title lockup, one hero scene that shows the act of genius about to happen, and a big yellow button with the verb.

**How to run these**
- One chat per game is fine. Attach the **Cooler Tetris home screen** and the **Kick the Can title screen** every time, as the pattern.
- Save as `assets/hub/<name>.png` with the names below. Portrait 941x1672, the same size as the Cooler Tetris home screen.
- Cooler Tetris's own goes in `assets/cooler-tetris/home.png`.

**Pattern (paste first in each chat)**

> Make a mobile game home screen in the exact style and layout of the two attached images: high-detail 16-bit pixel art, chunky visible pixels, night stadium palette of deep navy, royal blue, white, silver and stadium light glow. Portrait 941x1672. Top: the Bud Light + NFL lockup and the word PRESENTS, exactly as in the attachments. Below it: the game title in the same chunky italic slab lettering with the deep blue 3D extrusion. Middle and bottom: one hero scene. At the very bottom: a big yellow pixel button with dark navy text, like TAP TO PACK. Spell every word exactly as I write it.

**seat-upgrade.png**
> Title: SEAT UPGRADE. Hero scene: looking down a steep stadium aisle from the cheap seats at night, the field glowing far below, an usher in a yellow vest with his back turned halfway down, and two empty seats right on the 50 lit up like a target. Button: TAP TO SNEAK.

**quick-chill.png**
> Title: QUICK CHILL. Hero scene: a metal tub of ice at a night tailgate, one Bud Light can spinning in the ice water with frost spreading up it and cold mist rising, a salt canister tipped beside it, the stadium glowing behind. Button: TAP TO CHILL.

**wind-break.png**
> Title: WIND BREAK. Hero scene: a windy night tailgate, flags snapping and a paper plate flying, a grill with a flame bent sideways, and a wall of stacked Bud Light cases half built beside it with one more case hovering above. Button: TAP TO STACK.

**fridge-stack.png**
> Title: FRIDGE STACK. Hero scene: an open fridge glowing in a dark kitchen, a neat pyramid of Bud Light cans on their sides filling a shelf, one more can floating above the gap at the top, a doorbell light by the front door in the background. Button: TAP TO STACK.


## CAN GAMES screen

The first screen on the phone in the landing page. Right now it is cut from the bathroom picture and looks almost the same as Kick the Can's front door. This one is the cover for the whole series, so it shows one prop from every game.

**How to run it**
- New chat. Attach the **Kick the Can title screen**, the **Cooler Tetris home screen** and the **bathroom landing picture**.
- Save as `assets/hub/raw/can-games-screen.png`. I fit it to the phone and line the button up with the other front doors.

**Prompt**
> Make a phone game home screen in the exact style of the attached Kick the Can and Cooler Tetris screens: high-detail 16-bit pixel art, chunky visible pixels, night stadium palette of deep navy, royal blue, white, silver and stadium light glow. Tall phone screen, 9 by 20, portrait. Keep the top 6 percent plain dark navy sky, for the phone's camera notch. Then the Bud Light + NFL lockup and the word PRESENTS, exactly as in the attachments. Below it: CAN GAMES in the same chunky italic slab lettering with the deep blue 3D extrusion, as in the attached bathroom picture. Hero scene: the 50 yard line at night, stadium lights blazing, a full crowd behind. Lined up across the grass like a team photo, one prop from each game: a blue Bud Light can front and center, a blue Bud Light cooler with the lid up, a single folding stadium seat, a small round charcoal grill with a little smoke, and the open tailgate of a pickup truck at the edge. Everything sits on the grass and casts a shadow. Below the scene, small white text SELECT GAME between two thin lines. At the very bottom: a big yellow pixel button with dark navy text TAP TO START, the same shape and size as the Kick the Can button. Spell every word exactly as I write it. No other text.

**Checks**
- All five props read at phone size. If it's crowded, drop the truck first.
- The button is the same yellow, the same height and as wide as the Kick the Can button.
- No extra words or made-up logos.

## Music

Three loops, all written in tools/chiptunes.py. Or made in the same tool as the Kick the Can track. Instrumental, no vocals, 30 to 60 seconds, so they loop clean. Save as mp3. Each page plays its own loop after the first tap, with a sound button that every page remembers.

**assets/hub/music.mp3** (the CAN GAMES landing)
> Upbeat 16-bit video game menu music, chiptune with a stadium marching band feel. Punchy drums, bright brass-like square wave lead, a big crowd-chant rhythm. Gameday energy, not frantic. Instrumental, seamless loop, 45 seconds.

**assets/cooler-tetris/music.mp3** (Cooler Tetris)
> Driving 16-bit puzzle game music, chiptune, steady tempo around 130 bpm, a catchy bouncing bass line and a playful lead that repeats, with a tailgate party feel. Builds focus, not stress. Instrumental, seamless loop, 45 seconds.

**assets/seat-upgrade/music.mp3** (Seat Upgrade)
> Sneaky 16-bit caper music, chiptune, swung, around 108 bpm, minor key. Staccato tiptoe lead with sly chromatic slides, a walking bass that creeps, soft brushes and rim clicks, one held note when it's time to freeze. Mischievous, not scary. Instrumental, seamless loop, 60 seconds.
