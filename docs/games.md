# Games

Build order: Cooler Tetris, Seat Sneak (was Seat Upgrade), Quick Chill, Wind Break, Fridge Stack. Weeks 3 to 5 put the can at the center. Some games are dead simple on purpose.

---

## 1. Cooler Tetris
**End card:** Packing the cooler so everything fits and every can stays cold.

**Play:** Top-down cooler is the board. Pieces drop in: cans, ice, brats, dip, buns. Rotate and place. Cans go on the bottom, ice on top.

**Pieces (grid units):**
- Can: 1x1
- Ice bag: 2x2
- Brats tray: 2x1
- Dip tub: 1x1
- Buns: 3x1

**Win:** Lid closes.
**Lose:** Lid won't shut, or a warm can comes out at kickoff (cans not touching ice turn warm).

---

## 2. Seat Upgrade
**End card:** Buying the cheapest seats and knowing exactly where the empty good seats will be by the second quarter.

**Play:**
1. Binocular view pans the lower bowl. Fans get up for food. Tap the empties as they open.
2. Sneak down the aisle, past section 300, 200, 100. Hold to move, release to freeze. The usher turns around. Moving while he's facing you gets you caught.

**Clock:** Game clock. You have until halftime.
**Win:** On the 50 by halftime. Feet up.
**Lose:** Usher walks you back to the 300s.

---

## 3. Quick Chill
**End card:** Ice, water, salt. Spin the can. Cold in two minutes.

**Play:** Kickoff clock in the corner. A tub of ice and the crew's warm cans. Tap to shake salt in. Circle your thumb to spin the can in the ice water. Its frost meter fills while it spins. Slow down and it warms back up. Drop the next warm can in. Keep them all spinning.
**Win:** Every can frosted at kickoff.
**Lose:** A warm can at kickoff.

---

## 4. Wind Break
**End card:** Stacking cases into a wall so the grill stays lit.

**Play:** Dead simple. A windy tailgate, the grill flame flickering. A case of Bud Light slides back and forth above the stack. Tap to drop it. Whatever hangs over the edge falls off, so the wall gets narrower. The wind picks up as you go. About 30 seconds.
**Win:** The wall is tall enough and the flame stands straight up.
**Lose:** You miss the stack, or the wind blows the flame out.

---

## 5. Fridge Stack
**End card:** Stacking the cans on their sides. Twice as many fit.

**Play:** An open fridge shelf. Cans come in lying on their sides. Drop each one into the gap between two below so the pyramid nests tight. A can that lands on top of another rolls off. Fill the shelf before the crew walks in.
**Win:** Every can fits and the door shuts.
**Lose:** Cans left on the counter when the doorbell rings.

---

## Prototype: Beer Me (was Can Toss)
**End card:** Keeping the cooler at your feet and tossing the crew a can, so nobody gets up and nobody misses a play.

**Play:** Backyard on gameday night. The TV on the fence, the couch on the lawn, a buddy at the grill, one more by the fence. You're in your chair with the cooler at your feet. Pull back on the can and let go: longer pull, longer toss, the angle aims it. Whoever has their hands up catches it. Bank it off the other cooler on the lawn for a trick shot. The dog runs through and steals low ones.

**Score:** accuracy only. Catch 100, right in the hands +50, off the cooler +150, downtown to the fence +100, a moving target +50. Never anything about how many cans or how fast.
**In the way:** wind after the first catch (the flag on the fence shows it), a big puff of grill smoke that drifts across and hides whoever's behind it, a sprinkler whose jet knocks low cans sideways, and two of the crew throwing a football across the back of the lawn. Hit the football and the can drops.

**The crew:** nine catchers. The chair, the couch, the grill, the fence, two at the picnic table, the hammock and the neighbor leaning over the fence. Twelve cans in the cooler.

**Win:** The whole crew has a can. Touchdown on the TV.
**Lose:** Cooler's empty and someone's still waiting. Somebody has to get up.

**NFL marks:** real ones for the prototype, all listed in `games/can-toss/brand.js`. Set `NFL: false` there to take them out.

---

## Shelved
Swapped out. Specs kept in case they come back.

### Can Shuffle
**End card:** Writing your name on your can.

**Play:** A party table full of the same can. You set yours down. The crew's hands slide cans around, swap them, pick them up, put them back. Tap yours.
Round 1 and 2: hard on purpose. Round 3: a marker on the table. Tap it, your name goes on your can, and the shuffle can't fool you anymore.
**Win:** Your can, three rounds in a row.
**Lose:** You grab someone else's.

---

### One Trip
**End card:** One trip to the fridge for the whole crew.

**Play:** Commercial break clock. At the fridge, tap to stack cans in your arms. More cans, more wobble. Then the walk back: drag to keep the stack level past the dog, the doorway and the toy on the floor. Hand them out at the couch.
**Win:** Back before the break ends, every can still in your arms.
**Lose:** The game's back on and you're still in the kitchen.

---

### Beat the Rush
**End card:** Going at the two minute warning, not halftime.

**Play:** Seat view with scoreboard showing down, distance and clock. Situations change: TV timeout, third and long, two minute warning, red zone. Tap GO at the right moment. Then get through the line and back.

**Levels:** 1. Concession line. 2. Bathroom.
**Win:** Back in your seat before the snap.
**Lose:** Crowd roars, jumbotron flashes, you're still in line.

---

### Kickoff Burgers
**End card:** Timing the grill so the food hits the plate at kickoff.

**Play:** Burgers, dogs and corn cook at different speeds. Kickoff clock in the corner. Pull each item at the right second.
**Win:** Crew eats as the ball's in the air.
**Lose:** Burnt or raw at kickoff.

---

### The Exit Spot
**End card:** Parking nose out by the exit before the tailgate starts.

**Play:**
1. Pregame: pick your spot in the lot. Closer to the exit means a longer walk with the cooler.
2. Final whistle: Frogger through postgame traffic.

**Win:** First one out.

---

## Cut
**The Couch.** Grabbing a seat back isn't genius, it's luck. Doesn't earn the end card.

## Demo
**Kick the Can.** Lives in `marksarosi/kick-the-can-v2`. Starter game, not the lead.
