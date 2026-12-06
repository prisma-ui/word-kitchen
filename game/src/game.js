// Word Kitchen's rules, kept free of the DOM so they can be tested
// on their own. One round is 90 seconds: the recipe card names a
// kind of word, you trace it on the grid, press COOK, and the tiles
// you used vanish and fresh letters fall in.

import { WORDS, WORD_SET } from "./words.js";
import { dealRecipe, recipeMatches, spellableOnBoard } from "./recipes.js";
import { SIZE, newGrid, refill, adjacent } from "./grid.js";

export const ROUND_SECONDS = 90;
export const MIN_WORD = 3;
export const WRONG_PENALTY = 5;

export function createGame(rng = Math.random) {
  return {
    rng,
    grid: newGrid(rng),
    path: [],
    recipe: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    wordsCooked: [],
    bestWord: null,
    timeLeft: ROUND_SECONDS,
    phase: "menu", // menu | playing | over
    message: "",
    messageKind: "info",
    spellable: new Set(),
  };
}

// Every dictionary word the current board can actually spell, as a
// Set. Rebuilt after each refill so the recipe dealer only offers
// orders the player can fill.
export function computeSpellable(g) {
  const set = new Set();
  for (const [w] of WORDS) {
    if (spellableOnBoard(w, g.grid)) set.add(w);
  }
  g.spellable = set;
  return set;
}

export function startRound(g) {
  g.grid = newGrid(g.rng);
  g.path = [];
  g.score = 0;
  g.streak = 0;
  g.bestStreak = 0;
  g.wordsCooked = [];
  g.bestWord = null;
  g.timeLeft = ROUND_SECONDS;
  g.phase = "playing";
  g.message = "Cook what the card asks for!";
  g.messageKind = "info";
  computeSpellable(g);
  g.recipe = dealRecipe(g.rng, g.spellable, null, WORDS.map(([w]) => w));
  return g;
}

// Tap a tile: extend the word, or tap the last tile again to undo it.
export function selectTile(g, index) {
  if (g.phase !== "playing") return g;
  const last = g.path[g.path.length - 1];
  if (last === index) {
    g.path = g.path.slice(0, -1);
    return g;
  }
  if (g.path.includes(index)) return g;
  if (g.path.length > 0 && !adjacent(last, index)) return g;
  g.path = [...g.path, index];
  return g;
}

export function undoTile(g) {
  g.path = g.path.slice(0, -1);
  return g;
}

export function clearPath(g) {
  g.path = [];
  return g;
}

export function currentWord(g) {
  return g.path.map((i) => g.grid[i]).join("").toLowerCase();
}

// Score: length squared times ten, times a streak multiplier that
// grows half a step per consecutive success and caps at three times.
export function pointsFor(word, streak) {
  const mult = 1 + Math.min(streak, 4) * 0.5;
  return Math.round(word.length * word.length * 10 * mult);
}

export function cook(g) {
  if (g.phase !== "playing") return g;
  const word = currentWord(g);
  if (word.length < MIN_WORD) {
    g.message = "Too short — words need 3 letters or more.";
    g.messageKind = "bad";
    return g;
  }
  if (!WORD_SET.has(word)) {
    g.score = Math.max(0, g.score - WRONG_PENALTY);
    g.streak = 0;
    g.path = [];
    g.message = `"${word.toUpperCase()}" is not in the kitchen's book. −${WRONG_PENALTY} points.`;
    g.messageKind = "bad";
    return g;
  }
  if (!recipeMatches(g.recipe, word)) {
    g.score = Math.max(0, g.score - WRONG_PENALTY);
    g.streak = 0;
    g.path = [];
    g.message = `Tasty, but the card asked for something else. −${WRONG_PENALTY} points.`;
    g.messageKind = "bad";
    return g;
  }
  const pts = pointsFor(word, g.streak);
  g.score += pts;
  g.streak += 1;
  g.bestStreak = Math.max(g.bestStreak, g.streak);
  g.wordsCooked.push({ word, points: pts, recipe: g.recipe.text });
  if (!g.bestWord || pts > g.bestWord.points) g.bestWord = { word, points: pts };
  const used = g.path;
  g.grid = refill(g.grid, used, g.rng);
  g.path = [];
  computeSpellable(g);
  const prev = g.recipe.id;
  g.recipe = dealRecipe(g.rng, g.spellable, prev, WORDS.map(([w]) => w));
  g.message = `Cooked ${word.toUpperCase()}! +${pts} points.`;
  g.messageKind = "ok";
  return g;
}

// Ask for a different order. No penalty — but the clock keeps
// running, so skipping costs time.
export function skipRecipe(g) {
  if (g.phase !== "playing") return g;
  const prev = g.recipe ? g.recipe.id : null;
  g.recipe = dealRecipe(g.rng, g.spellable, prev, WORDS.map(([w]) => w));
  g.message = "New order on the card.";
  g.messageKind = "info";
  return g;
}

export function tick(g) {
  if (g.phase !== "playing") return g;
  g.timeLeft -= 1;
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    g.phase = "over";
    g.path = [];
    g.message = "Time! The kitchen closes.";
    g.messageKind = "info";
  }
  return g;
}

export { SIZE };
