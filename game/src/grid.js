// The letter grid: 6x6, letters drawn from an English-frequency bag
// so vowels and common consonants show up often enough to cook with.
// Used tiles vanish; the tiles above fall down and fresh letters
// drop in from the top.

export const SIZE = 6;

// One entry per ~1000 letters of running English text, vowels first
// so a 6x6 board almost always holds two or three of each.
const BAG =
  "EEEEEEEEEEEE" + "AAAAAAAAA" + "IIIIIIII" + "OOOOOOOO" + "NNNNNN" +
  "RRRRRR" + "TTTTTT" + "LLLL" + "SSSS" + "UUUU" + "DDDD" + "GG" +
  "BB" + "CC" + "MM" + "PP" + "FF" + "HH" + "VV" + "WW" + "YY" +
  "K" + "J" + "X" + "Q" + "Z";

export function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

export function newGrid(rng) {
  const g = [];
  for (let i = 0; i < SIZE * SIZE; i++) g.push(drawLetter(rng));
  return g;
}

// Remove the tiles at `indices`, let the tiles above fall, and fill
// the gaps at the top with fresh letters. Returns the new grid.
export function refill(grid, indices, rng) {
  const gone = new Set(indices);
  const next = grid.slice();
  for (let c = 0; c < SIZE; c++) {
    const column = [];
    for (let r = SIZE - 1; r >= 0; r--) {
      const i = r * SIZE + c;
      if (!gone.has(i)) column.push(next[i]);
    }
    while (column.length < SIZE) column.push(drawLetter(rng));
    for (let r = SIZE - 1, k = 0; r >= 0; r--, k++) {
      next[r * SIZE + c] = column[k];
    }
  }
  return next;
}

// Are two cell indices neighbours on the board (8 directions)?
export function adjacent(a, b) {
  const ar = Math.floor(a / SIZE), ac = a % SIZE;
  const br = Math.floor(b / SIZE), bc = b % SIZE;
  return Math.max(Math.abs(ar - br), Math.abs(ac - bc)) === 1;
}
