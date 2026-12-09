/**
 * Desktop island: reuses the web Live Activity pill and feeds it REAL system
 * data (clock, battery, CPU, system memory) plus user notifications pushed
 * from the tray / local API.
 */
import { LiveActivityPill, VARIANTS } from "../web/overlays/live-activity/live-activity.js";

const api = window.desktop;
const pill = new LiveActivityPill(document.getElementById("la"), { autoCycle: 6, expandedOnHover: true });

const byId = Object.fromEntries(VARIANTS.map((v, i) => [v.id, i]));

/* ---------- System stats ---------- */
let stats = { cpu: 0, mem: 0, battery: null, charging: false };
function fmtClock() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function applyStats() {
  // "task" variant → clock
  const task = VARIANTS[byId.task];
  task.trail = `<b class="v blue">${fmtClock()}</b>`;
  task.expanded = { title: "Clock", sub: new Date().toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" }), big: fmtClock() };
  // "cycling" variant → CPU
  const cpu = VARIANTS[byId.cycling];
  cpu.trail = `<b class="v yellow">CPU ${Math.round(stats.cpu)}%</b>`;
  cpu.expanded = { title: "Processor", sub: "Total CPU usage", big: `${Math.round(stats.cpu)}%` };
  // "transit" variant → memory
  const mem = VARIANTS[byId.transit];
  mem.trail = `<b class="v green">RAM ${Math.round(stats.mem)}%</b>`;
  mem.expanded = { title: "Memory", sub: "System memory in use", big: `${Math.round(stats.mem)}%` };
  // charging variant → battery
  if (stats.battery != null) {
    const ch = VARIANTS[byId.charging];
    const pct = Math.round(stats.battery * 100);
    ch.label = stats.charging ? "Charging" : "Battery";
    ch.trail = `<b class="v green">${pct}%</b>`;
    ch.expanded = { title: stats.charging ? "Charging" : "On battery", sub: "Battery level", big: `${pct}%` };
  }
}
applyStats();

api?.onStats((s) => {
  stats = { ...stats, ...s };
  applyStats();
  // If the currently shown variant is a system one, refresh its text in place
  const v = VARIANTS[pill.index];
  if (["task", "cycling", "transit", "charging"].includes(v.id) && pill.phase === "idle") {
    pill.renderVariant(v);
  }
});

/* Battery via web API as a fallback (works in Chromium on Windows laptops) */
if (navigator.getBattery) {
  navigator.getBattery().then((b) => {
    const upd = () => {
      stats.battery = b.level;
      stats.charging = b.charging;
      applyStats();
    };
    b.addEventListener("levelchange", upd);
    b.addEventListener("chargingchange", upd);
    upd();
  }).catch(() => {});
}

/* ---------- Notifications ---------- */
const queue = [];
api?.onNotify((n) => {
  const focus = VARIANTS[byId.focus];
  focus.trail = `<b class="v">${escapeHtml(n.title || "Notification")}</b>`;
  focus.expanded = { title: escapeHtml(n.title || "Notification"), sub: escapeHtml(n.body || ""), big: "" };
  queue.push(byId.focus);
  pill.goTo(byId.focus);
});
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/* ---------- Hover → expanded, and click-through hit testing ---------- */
const pillEl = document.querySelector(".la-pill");
let hovering = false;
function reportHover(inside) {
  if (inside === hovering) return;
  hovering = inside;
  api?.setInteractive(inside);
}
pillEl.addEventListener("pointerenter", () => reportHover(true));
pillEl.addEventListener("pointerleave", () => reportHover(false));

// The main process forwards global cursor positions; use them as a fallback
// because pointerleave is not delivered while the window ignores mouse events.
api?.onCursor(({ x, y }) => {
  const r = pillEl.getBoundingClientRect();
  const inside = x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4;
  reportHover(inside);
  if (inside !== pill.expanded) pill.setExpanded(inside);
});

// Right-click: advance to next activity
pillEl.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  pill.next();
});
