// Wires Word Kitchen together: clicks on the grid, the COOK /
// Undo / Skip buttons, the 90-second clock, and the keyboard
// (type a letter to pick a matching tile next to your word,
// Backspace undoes, Enter cooks, Esc clears).

import {
  createGame, startRound, selectTile, undoTile, clearPath, cook,
  skipRecipe, tick, currentWord,
} from "./game.js";
import { render } from "./render.js";
import { adjacent } from "./grid.js";

const game = createGame(Math.random);
let timer = null;

function stopClock() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function startClock() {
  stopClock();
  timer = setInterval(() => {
    tick(game);
    render(game);
    if (game.phase === "over") stopClock();
  }, 1000);
}

function start() {
  startRound(game);
  render(game);
  startClock();
  document.getElementById("grid").focus();
}

// Keyboard: type a letter and the game picks a matching tile next
// to the word so far (or anywhere, when starting a word).
function typeLetter(ch) {
  if (game.phase !== "playing") return;
  const letter = ch.toUpperCase();
  const last = game.path[game.path.length - 1];
  const candidates = [];
  game.grid.forEach((tile, i) => {
    if (tile !== letter || game.path.includes(i)) return;
    if (game.path.length === 0 || adjacent(last, i)) candidates.push(i);
  });
  if (candidates.length > 0) {
    selectTile(game, candidates[0]);
    render(game);
  }
}

document.getElementById("grid").addEventListener("click", (e) => {
  const tile = e.target.closest(".tile");
  if (!tile) return;
  selectTile(game, Number(tile.dataset.index));
  render(game);
});

document.getElementById("cook-btn").addEventListener("click", () => {
  cook(game);
  render(game);
});
document.getElementById("undo-btn").addEventListener("click", () => {
  undoTile(game);
  render(game);
});
document.getElementById("skip-btn").addEventListener("click", () => {
  skipRecipe(game);
  render(game);
});
document.getElementById("start-btn").addEventListener("click", start);
document.getElementById("again-btn").addEventListener("click", start);
document.getElementById("how-btn").addEventListener("click", () => {
  document.getElementById("howto").classList.toggle("hidden");
});

document.addEventListener("keydown", (e) => {
  if (game.phase === "menu" && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    start();
    return;
  }
  if (game.phase === "over" && e.key === "Enter") {
    start();
    return;
  }
  if (game.phase !== "playing") return;
  if (/^[a-zA-Z]$/.test(e.key)) {
    typeLetter(e.key);
  } else if (e.key === "Backspace") {
    e.preventDefault();
    undoTile(game);
    render(game);
  } else if (e.key === "Enter") {
    cook(game);
    render(game);
  } else if (e.key === "Escape") {
    clearPath(game);
    render(game);
  }
});

// Exposed for automated tests and screenshots; the game itself
// never reads this handle.
window.wordKitchen = game;

// First paint: the menu overlay sits over an idle board.
render(game);
