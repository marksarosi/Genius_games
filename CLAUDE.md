# Bud Light Genius Games (NFL)

A series of small 8-bit phone games for the Bud Light NFL brief. Each game is one "act of genius" from the Bud Light Genius platform that you get to play.

Owner: Mark Sarosi, ECD, Anomaly NYC.

## Read first
- `docs/brief.md`: the platform, the NFL brief, and how the series runs
- `docs/games.md`: specs for all five games
- `docs/art-prompts.md`: image generator prompts for every asset
- `assets/ASSETS.md`: expected file names and asset status

## Platform
Bud Light Genius. Bud Light celebrates and enables acts of genius that make beer time better for the crew.
For this brief: acts of genius that make NFL gameday better for the crew.

NFL and March Madness are separate briefs. This repo is NFL only. Don't mix them.

## Rules for every game
- One act of genius per game. The game *is* the genius move, not a random minigame.
- One thumb. Over in about the length of a commercial break.
- Ends on an end card with the act of genius written out plainly, then GENIUS in blue neon.
- Nothing about drinking fast. No chugging, no shotgunning, no consumption meters. The verbs are about the can, the seat, the line, the grill. Never the drinking.
- 21+ age gate before anything loads.
- Kick the Can (see `marksarosi/kick-the-can-v2`) is the demo/starter game. Match its look and its tech stack unless told otherwise.

## Art
- Chunky 8-bit pixel art. Royal blue, navy, white, silver, grass green. Stadium lights.
- Sprites come in as PNGs, often generated on a flat magenta (#FF00FF) background. Key out the magenta before using them.
- Animation frames come as horizontal strips. If a strip is uneven, use the best frame and build the rest.
- If an asset is missing, draw a simple placeholder so gameplay can be tested. Never block on art.
- The code handles all text, scores, timers, scoreboard numbers, buttons, the binocular mask and screen shake. Art never contains text, except each game's title lockup and its big call-out words (LID SHUT!), made as lettering art like Kick the Can's.

## Copy voice
Short. Plain. Physical. Declarative. Fragments are fine.
No em dashes or en dashes anywhere, in copy, UI strings or docs.
Nothing addy, clever or flowery. Show the specific thing, don't name the feeling.

## Working style
Keep building without stopping to ask permission. Flag honestly when something isn't working or a version gets worse.
