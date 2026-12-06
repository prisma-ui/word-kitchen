// Recipe cards: the orders the kitchen asks for. A recipe is a test
// over a word; every recipe is checkable from the spelling and the
// word's tag alone, so the player can always reason about it.
// `pick` draws a recipe the current board can plausibly serve: it
// prefers recipes whose test matches at least one word that is
// spellable on the board, and falls back to any recipe.

import { TAG_OF } from "./words.js";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function hasDouble(w) {
  for (let i = 1; i < w.length; i++) if (w[i] === w[i - 1]) return true;
  return false;
}
function countLetter(w, ch) {
  let n = 0;
  for (const c of w) if (c === ch) n++;
  return n;
}

// Each recipe: { id, text(word) -> the card text, test(word) -> bool,
// weight } — weight biases how often a recipe is dealt.
export const RECIPES = [
  {
    id: "len3",
    text: () => "Cook a 3-letter word",
    test: (w) => w.length === 3,
    weight: 3,
  },
  {
    id: "len4",
    text: () => "Cook a 4-letter word",
    test: (w) => w.length === 4,
    weight: 4,
  },
  {
    id: "len5",
    text: () => "Cook a 5-letter word",
    test: (w) => w.length === 5,
    weight: 4,
  },
  {
    id: "len6",
    text: () => "Cook a word of 6 letters or more",
    test: (w) => w.length >= 6,
    weight: 3,
  },
  {
    id: "len7",
    text: () => "Cook a word of 7 letters or more",
    test: (w) => w.length >= 7,
    weight: 2,
  },
  {
    id: "animal",
    text: () => "Cook an animal",
    test: (w) => TAG_OF.get(w) === "A",
    weight: 4,
  },
  {
    id: "food",
    text: () => "Cook a food",
    test: (w) => TAG_OF.get(w) === "F",
    weight: 4,
  },
  {
    id: "ing",
    text: () => "Cook a word ending in -ING",
    test: (w) => w.endsWith("ing"),
    weight: 3,
  },
  {
    id: "double",
    text: () => "Cook a word with a double letter",
    test: (w) => hasDouble(w),
    weight: 3,
  },
  {
    id: "starts",
    text: (letter) => `Cook a word starting with ${letter}`,
    test: (w, letter) => w.startsWith(letter.toLowerCase()),
    needsLetter: true,
    weight: 3,
  },
  {
    id: "ends",
    text: (letter) => `Cook a word ending in ${letter}`,
    test: (w, letter) => w.endsWith(letter.toLowerCase()),
    needsLetter: true,
    weight: 2,
  },
  {
    id: "contains2",
    text: (letter) => `Cook a word with the letter ${letter} twice`,
    test: (w, letter) => countLetter(w, letter.toLowerCase()) >= 2,
    needsLetter: true,
    weight: 2,
  },
  {
    id: "vowel",
    text: () => "Cook a word with 3 vowels or more",
    test: (w) => countLetter(w, "a") + countLetter(w, "e") + countLetter(w, "i") + countLetter(w, "o") + countLetter(w, "u") >= 3,
    weight: 2,
  },
  {
    id: "noE",
    text: () => "Cook a word with no E in it",
    test: (w) => !w.includes("e"),
    weight: 2,
  },
];

function randomLetter(rng) {
  // Common letters make fairer orders; Q, X, Z, J almost never.
  const bag = "ETAOINSHRDLUCMPFBGWYVK";
  return bag[Math.floor(rng() * bag.length)];
}

// A word is "spellable" on the board when the board holds the word's
// letters on a connected (8-direction) path. Used only to keep the
// dealt recipe fair; the player may still cook any valid word.
export function spellableOnBoard(word, board) {
  const n = board.length;
  const size = Math.sqrt(n);
  const cells = board.map((ch, i) => ({ ch, r: Math.floor(i / size), c: i % size }));
  const seen = new Set();
  function walk(pos, idx) {
    if (idx === word.length) return true;
    const { r, c } = cells[pos];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const j = nr * size + nc;
        if (seen.has(j) || cells[j].ch.toLowerCase() !== word[idx]) continue;
        seen.add(j);
        if (walk(j, idx + 1)) return true;
        seen.delete(j);
      }
    }
    return false;
  }
  for (let i = 0; i < n; i++) {
    if (cells[i].ch.toLowerCase() !== word[0]) continue;
    seen.clear();
    seen.add(i);
    if (walk(i, 1)) return true;
  }
  return false;
}

// Deal a recipe. `spellable` is a Set of the words spellable on the
// current board (built once per refill by game.js); a recipe is
// preferred when some word passing it is in that set. `lastId`
// avoids dealing the same card twice in a row.
export function dealRecipe(rng, spellable, lastId, wordList) {
  const pool = [];
  for (const r of RECIPES) {
    for (let k = 0; k < r.weight; k++) pool.push(r);
  }
  for (let attempt = 0; attempt < 12; attempt++) {
    const r = pool[Math.floor(rng() * pool.length)];
    if (r.id === lastId && attempt < 8) continue;
    const letter = r.needsLetter ? randomLetter(rng) : null;
    const ok = wordList.some(
      (w) => r.test(w, letter) && spellable.has(w),
    );
    if (ok || attempt >= 6) {
      return { id: r.id, letter, text: r.text(letter) };
    }
  }
  return { id: "len4", letter: null, text: RECIPES.find((r) => r.id === "len4").text() };
}

export function recipeMatches(recipe, word) {
  const r = RECIPES.find((x) => x.id === recipe.id);
  if (!r) return false;
  return r.test(word, recipe.letter);
}

export { LETTERS };
