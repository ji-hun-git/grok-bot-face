/**
 * Desktop widgets board: reuses the live widget cards from the web widgets
 * page (same markup + behaviour) and makes them draggable. Positions persist.
 */
const api = window.desktop;
const board = document.getElementById("board");

async function loadCards() {
  const html = await (await fetch("../web/overlays/widgets/index.html")).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const cards = [...doc.querySelectorAll(".wgrid > .w")];
  // Pick a curated subset for the desktop
  const pick = [0, 1, 4, 7, 10, 11, 12, 14];
  const saved = (await api?.loadPositions()) || {};
  pick.forEach((idx, i) => {
    const src = cards[idx];
    if (!src) return;
    const wrap = document.createElement("div");
    wrap.className = "dw";
    wrap.dataset.id = `w${idx}`;
    wrap.appendChild(document.importNode(src, true));
    const def = { x: 20 + (i % 4) * 230, y: 20 + Math.floor(i / 4) * 230 };
    const p = saved[`w${idx}`] || def;
    wrap.style.left = `${p.x}px`;
    wrap.style.top = `${p.y}px`;
    board.appendChild(wrap);
    makeDraggable(wrap);
  });
  // Load the widgets behaviour (tickers, sparklines, rings…)
  await import("../web/overlays/widgets/widgets.js");
}

function makeDraggable(el) {
  let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
  el.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, li, input")) return;
    dragging = true;
    sx = e.clientX;
    sy = e.clientY;
    ox = parseFloat(el.style.left) || 0;
    oy = parseFloat(el.style.top) || 0;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const x = Math.max(0, Math.min(innerWidth - el.offsetWidth, ox + e.clientX - sx));
    const y = Math.max(0, Math.min(innerHeight - el.offsetHeight, oy + e.clientY - sy));
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    persist();
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
}

function persist() {
  const pos = {};
  document.querySelectorAll(".dw").forEach((el) => {
    pos[el.dataset.id] = { x: parseFloat(el.style.left) || 0, y: parseFloat(el.style.top) || 0 };
  });
  api?.savePositions(pos);
}

document.getElementById("reset").addEventListener("click", () => {
  api?.savePositions({});
  board.innerHTML = "";
  loadCards();
});

loadCards();
