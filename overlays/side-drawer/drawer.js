/**
 * Side navigation drawer.
 *
 * Layout: a slim icon rail on the far left + a wider drawer panel that slides
 * out with a spring. Collapsed, the rail stays visible (icons only). Expanded,
 * the panel reveals profile, grouped navigation, nested document tree and search.
 *
 * Items highlight with a sliding "lens" background; nested folders expand with
 * a spring-driven height; counters and badges are static labels.
 */
import { Spring, SPRING, loop, clamp, watchReducedMotion } from "../../shared/motion.js";

let reduced = watchReducedMotion((v) => (reduced = v));
const tick = [];
loop((dt, t) => tick.forEach((f) => f(dt, t)));

const shell = document.getElementById("shell");
const drawer = document.getElementById("drawer");
const toggle = document.getElementById("drawer-toggle");

const RAIL = 64;
const OPEN = 300;
const width = new Spring(OPEN, { stiffness: 260, damping: 26 });
let open = true;

function setOpen(v) {
  open = v;
  width.target = v ? OPEN : 0;
  if (reduced) width.snap(width.target);
  shell.classList.toggle("collapsed", !v);
  toggle.setAttribute("aria-expanded", String(v));
}
toggle.addEventListener("click", () => setOpen(!open));
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
    e.preventDefault();
    setOpen(!open);
  }
  if (e.key === "Escape" && open && innerWidth < 720) setOpen(false);
});

tick.push((dt) => {
  width.step(dt);
  drawer.style.width = `${Math.max(0, width.value).toFixed(2)}px`;
  const p = clamp(width.value / OPEN, 0, 1);
  drawer.style.setProperty("--p", p.toFixed(3));
});

/* ---------- Sliding highlight in the drawer list ---------- */
const list = document.getElementById("nav-list");
const hl = document.getElementById("nav-hl");
const hy = new Spring(0, SPRING.snappy);
const hh = new Spring(40, SPRING.snappy);
const items = [...list.querySelectorAll(".nav-item")];
function highlight(el, snap) {
  const top = el.offsetTop;
  hy.target = top;
  hh.target = el.offsetHeight;
  if (snap || reduced) {
    hy.snap(top);
    hh.snap(el.offsetHeight);
  }
  items.forEach((i) => i.classList.toggle("active", i === el));
}
items.forEach((el) =>
  el.addEventListener("click", () => {
    highlight(el);
    document.getElementById("page-title").textContent = el.dataset.title || el.textContent.trim();
  })
);
requestAnimationFrame(() => highlight(items[0], true));
tick.push((dt) => {
  hy.step(dt);
  hh.step(dt);
  hl.style.transform = `translateY(${hy.value.toFixed(2)}px)`;
  hl.style.height = `${hh.value.toFixed(2)}px`;
});

/* ---------- Rail icon selection ---------- */
const railItems = [...document.querySelectorAll(".rail-item[data-section]")];
const railInd = document.getElementById("rail-ind");
const ry = new Spring(0, SPRING.bouncy);
railItems.forEach((b) =>
  b.addEventListener("click", () => {
    railItems.forEach((x) => x.classList.toggle("active", x === b));
    ry.target = b.offsetTop;
    if (!open) setOpen(true);
    const sec = document.getElementById(`sec-${b.dataset.section}`);
    sec?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  })
);
requestAnimationFrame(() => ry.snap(railItems[0].offsetTop));
tick.push((dt) => {
  ry.step(dt);
  railInd.style.transform = `translateY(${ry.value.toFixed(2)}px)`;
});

/* ---------- Nested folder tree ---------- */
document.querySelectorAll(".tree-toggle").forEach((btn) => {
  const kids = btn.parentElement.querySelector(".tree-children");
  const h = new Spring(kids.scrollHeight, SPRING.gentle);
  let expanded = true;
  const measure = () => {
    kids.style.height = "auto";
    const n = kids.scrollHeight;
    kids.style.height = "";
    return n;
  };
  btn.addEventListener("click", () => {
    expanded = !expanded;
    h.target = expanded ? measure() : 0;
    if (reduced) h.snap(h.target);
    btn.setAttribute("aria-expanded", String(expanded));
    btn.parentElement.classList.toggle("open", expanded);
  });
  btn.parentElement.classList.add("open");
  btn.setAttribute("aria-expanded", "true");
  tick.push((dt) => {
    h.step(dt);
    kids.style.height = `${Math.max(0, h.value).toFixed(2)}px`;
  });
});

/* ---------- Mobile: start collapsed ---------- */
if (innerWidth < 720) setOpen(false);

/* Gallery preview mode */
if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");
