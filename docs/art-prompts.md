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

**fans.png**
```
[sprite style] Sprite sheet of 4 different generic football fans, varied ages, body types and jerseys in blue, white and silver, no logos. Each fan shown 3 ways side by side: sitting in a stadium seat, standing up, walking away from the viewer.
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
- Attach the Kick the Can **title screen** and **stadium.png** to the first message as the style reference. Attach them again if it starts to drift.
- Paste **Style** once at the top of the chat. Then send each prompt on its own.
- "Transparent" means a PNG with a see-through background. If it comes back on black, white or a checkerboard, reply: *"Same image, transparent background PNG."* Flat magenta (#FF00FF) also works. The code keys it out.
- Save with the file names below into `assets/cooler-tetris/`.

**Style (paste first)**

> We're making art for a mobile game in the exact style of the attached images: high-detail 16-bit pixel art, like a premium modern retro sports game. Chunky, visible square pixels, crisp edges, no blur, no smooth gradients. Night palette: deep navy (#00083f), royal blue (#1238e8), cyan-blue highlights, white, silver, warm floodlight glow, grass green. The game is a top-down packing puzzle: a cooler seen from directly above, and things packed into it. Unless I say otherwise, the camera looks straight down, perfectly top-down, no perspective, no tilt. Every image must match this camera, light and pixel size so the pieces layer together. Never add text, logos, UI or watermarks unless I ask.

**cooler-open.png** (the board, the most important one)
> Portrait 1024x1536. A big white and royal blue picnic cooler seen from directly above, lid off, sitting on dark asphalt in a stadium parking lot at night. The cooler fills most of the image. Its inside is an empty rectangle with a flat pale blue plastic floor, exactly 3 wide by 4 tall, perfectly straight walls, no perspective. Thick white rim, blue outer shell, side handles. Leave the floor completely empty and evenly lit. I will place items on it in a grid.

**piece-can.png** (transparent)
> Square 512x512, transparent background. One Bud Light can seen from directly above: the round silver top with the pull tab, a thin ring of royal blue showing at the edge. Fills the square with a little space around it. No shadow.

**piece-can-warm.png** (transparent)
> Same image as piece-can.png, same size and position, but warm: dull, sweaty, beads of water on the top, a faint orange glow at the rim. No text.

**piece-can-cold.png** (transparent)
> Same image as piece-can.png, same size and position, but ice cold: frost on the rim, small white sparkle pixels. No text.

**piece-ice.png** (transparent)
> Square 1024x1024, transparent background. A clear plastic bag of ice cubes seen from directly above, square, filling the whole square edge to edge. Knot tied at one corner. Cubes catch cyan and white highlights. No text on the bag.

**piece-brats.png** (transparent)
> Landscape 1024x512, exactly twice as wide as tall, transparent background. A rectangular foil tray of grilled bratwurst seen from directly above, filling the image edge to edge. Six brats in a row, grill marks. Silver foil rim.

**piece-dip.png** (transparent)
> Square 512x512, transparent background. A round plastic tub of dip seen from directly above, clear lid on, orange queso visible through it. Fills the square with a little space around it.

**piece-buns.png** (transparent)
> Landscape 1536x512, exactly three times as wide as tall, transparent background. A long plastic bag of hot dog buns seen from directly above, filling the image edge to edge. Twist tie at one end. No text on the bag.

**cooler-states.png** (transparent)
> Landscape 1536x768, transparent background. The same cooler, now seen from the side, low camera, floodlight from above. Drawn twice side by side, same size, same position in each half. Left: lid shut tight and flush, latched. Right: lid propped open on a crooked angle, a bag of buns and a can sticking out under it.

**kickoff-cold.png** (transparent)
> Portrait 1024x1536, transparent background. A hand reaching up out of a cooler full of ice, holding a frosted Bud Light can, ice chips falling off it, cold mist. Arm in a navy jersey sleeve. Low camera, can in the top half.

**kickoff-warm.png** (transparent)
> Same image as kickoff-cold.png, same size, same arm and position, but the can is warm and sweating, no ice, the hand holding it limp and tilted. No mist.

**lot-bg.png**
> Portrait 1024x1536. Top-down view of a stadium parking lot at night: dark asphalt, faded white parking lines, the edge of a pickup truck tailgate along the bottom, stadium glow from the top edge. The middle of the image is plain asphalt, nothing on it. No people, no text.

**Checks before you send them**
- Pixels the same size across all of them (zoom in and compare)
- Pieces fill their image edge to edge at the exact shape asked: can and dip 1x1, ice 2x2, brats 2x1, buns 3x1
- Cooler floor empty
- Transparent where it says transparent

---

## Seat Upgrade

**bowl-bg.png**
```
[background style, but wide landscape 3:1] View from the top row of the upper deck of a football stadium at night, looking down at the whole lower bowl and the green field, stadium lights glowing, crowd as tiny pixel dots, some empty seats scattered in the lower sections.
```

**seats-bg.png**
```
[background style] Close-up of a block of blue stadium seats, rows stacked, seen slightly from above. All seats empty. Even grid so fans can be placed in them.
```

**aisle-bg.png**
```
[background style] Steep concrete stadium aisle stairs going down toward the field, seen from above and behind, blue seats on both sides, three section signs hanging along the way with blank boards.
```

**usher.png**
```
[sprite style] A stadium usher in a yellow vest and cap, holding a flashlight. 3 poses side by side: back turned to the viewer, turning his head over his shoulder, facing forward with flashlight pointed straight at the viewer.
```

**caught.png**
```
[sprite style] The usher walking the football fan back up the stairs by the elbow, fan looking down, defeated. Side view.
```

**win-50.png**
```
[sprite style] The football fan sitting in a front row seat at the 50 yard line, feet up on the railing, hands behind his head, field behind him.
```

---

## Beat the Rush

**seatview-bg.png**
```
[background style] View from a stadium seat looking at the field during a game at night, players as small pixel figures on the field, a big blank scoreboard hanging above the far end zone, crowd around.
```

**concourse-bg.png**
```
[background style, but wide landscape 3:1] Side view of a stadium concourse, concrete floor, a concession stand with a counter on the left end, a restroom doorway on the right end, empty floor in between for a line of people.
```

**jumbotron.png**
```
[sprite style] A stadium jumbotron screen exploding with fireworks and confetti, bright flashing lights, celebration. No words on the screen.
```

**win-seat.png**
```
[sprite style] The football fan dropping into his stadium seat just in time, holding a Bud Light can, other fans around him leaning forward watching the field.
```
