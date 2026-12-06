# Word Kitchen — spell to order

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/prisma-ui/word-kitchen/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/prisma-ui/word-kitchen/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game for the make.fun
"Build a Word Game People Want to Play" bounty.

## The twist

Any word is not enough. The recipe card orders a *kind* of word — an
animal, a 5-letter word, a word ending in -ING, a word with a double
letter, a word starting with S — and you must cook exactly that.
Trace the word on the 6×6 letter grid, press COOK, and the tiles you
used vanish while fresh letters fall in. A wrong word, or a word that
is not what was ordered, costs 5 points and breaks your streak.

## How to play

- Click letters next to each other (including diagonally) to trace a
  word, or type letters on the keyboard — the game picks a matching
  tile next to your word.
- Press **COOK** or Enter to serve it. Backspace undoes a tile,
  Esc clears the word, and **Skip order** asks for a different card
  (the clock keeps running).
- Scoring: a word scores its length squared × 10, times a streak
  multiplier that grows half a step per consecutive success, up to ×3.
- One round lasts 90 seconds. The end screen shows your score, dishes
  cooked, best dish and longest streak.

The kitchen's book holds 2,211 words, each tagged as an animal, a
food, or a general word, so every recipe card is checkable from the
spelling alone. The dealer only offers orders the current board can
actually serve.

## Files

- `game/index.html` — the page; `game/style.css` — warm diner styling
- `game/src/words.js` — the 2,211-word book with animal/food tags
- `game/src/recipes.js` — the recipe cards and the fairness dealer
- `game/src/grid.js` — the 6×6 letter grid, gravity and refills
- `game/src/game.js` — the rules: scoring, streaks, timer, cooking
- `game/src/render.js` — draws the state into the page
- `game/src/main.js` — clicks, keys and the 90-second clock
- `main.ts` — hands the game in: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the house dossier library, unchanged
  from the bounty kit

## Play it

Serve `game/` with any static server and open `index.html` — no
build step, no network, nothing leaves the browser:

```sh
python3 -m http.server --directory game 8000
# open http://localhost:8000/
```

## License

MIT — see `LICENSE`.
