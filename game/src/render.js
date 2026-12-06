// Draws the game state into the page. render() is called after
// every move and every clock tick; it rebuilds the grid buttons and
// refreshes the score, timer, recipe card and cooked list.

import { SIZE, currentWord } from "./game.js";

const $ = (id) => document.getElementById(id);

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function renderGrid(g) {
  const grid = $("grid");
  grid.innerHTML = "";
  const word = currentWord(g);
  g.grid.forEach((letter, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tile";
    b.textContent = letter;
    b.dataset.index = String(i);
    b.setAttribute("aria-label", `Tile ${letter}, row ${Math.floor(i / SIZE) + 1}, column ${(i % SIZE) + 1}`);
    const pos = g.path.indexOf(i);
    if (pos !== -1) {
      b.classList.add("selected");
      b.dataset.order = String(pos + 1);
    }
    grid.appendChild(b);
  });
  grid.setAttribute("aria-label", `Letter grid, current word ${word || "none"}`);
}

function renderCooked(g) {
  const list = $("cooked-list");
  list.innerHTML = "";
  const recent = g.wordsCooked.slice(-6).reverse();
  if (recent.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No dishes cooked yet — trace a word on the grid.";
    list.appendChild(li);
    return;
  }
  for (const dish of recent) {
    const li = document.createElement("li");
    const w = document.createElement("span");
    w.className = "dish-word";
    w.textContent = dish.word.toUpperCase();
    const p = document.createElement("span");
    p.className = "dish-points";
    p.textContent = `+${dish.points}`;
    const r = document.createElement("span");
    r.className = "dish-recipe";
    r.textContent = dish.recipe;
    li.append(w, p, r);
    list.appendChild(li);
  }
}

export function render(g) {
  $("score").textContent = String(g.score);
  $("streak").textContent = g.streak > 1 ? `🔥 ${g.streak} in a row` : g.streak === 1 ? "🔥 1 in a row" : "—";
  const time = $("time");
  time.textContent = fmtTime(g.timeLeft);
  time.classList.toggle("urgent", g.timeLeft <= 15 && g.phase === "playing");
  $("words-count").textContent = String(g.wordsCooked.length);

  const recipe = $("recipe-text");
  recipe.textContent = g.recipe ? g.recipe.text : "—";
  $("current-word").textContent = currentWord(g).toUpperCase() || "Trace letters on the grid…";
  const cookBtn = $("cook-btn");
  cookBtn.disabled = g.phase !== "playing" || g.path.length === 0;
  $("undo-btn").disabled = g.phase !== "playing" || g.path.length === 0;
  $("skip-btn").disabled = g.phase !== "playing";

  const msg = $("message");
  msg.textContent = g.message;
  msg.className = `message ${g.messageKind}`;

  renderGrid(g);
  renderCooked(g);

  $("start-overlay").classList.toggle("hidden", g.phase !== "menu");
  const end = $("end-overlay");
  end.classList.toggle("hidden", g.phase !== "over");
  if (g.phase === "over") {
    $("final-score").textContent = String(g.score);
    $("final-words").textContent = String(g.wordsCooked.length);
    $("final-best").textContent = g.bestWord
      ? `${g.bestWord.word.toUpperCase()} (+${g.bestWord.points})`
      : "—";
    $("final-streak").textContent = String(g.bestStreak);
  }
}
