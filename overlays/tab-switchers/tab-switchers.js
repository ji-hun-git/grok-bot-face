/**
 * Physics tab switchers — six small, spring-driven navigation controls.
 * Every moving part is driven by the shared Spring solver.
 */
import { Spring, SPRING, clamp, loop, squashStretch, watchReducedMotion } from "../../shared/motion.js";

let reduced = watchReducedMotion((v) => (reduced = v));
const updaters = [];
loop((dt, t) => {
  for (const u of updaters) u(dt, t);
});

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ------------------------------------------------------------------ */
/* 1. Segmented pill — indicator slides, squashes & stretches on X     */
/* ------------------------------------------------------------------ */
function segmented(root) {
  const tabs = $$("button", root);
  const ind = $(".seg-ind", root);
  const x = new Spring(0, SPRING.snappy);
  const w = new Spring(0, SPRING.snappy);
  let active = 0;

  const place = (i, snap = false) => {
    active = i;
    const t = tabs[i];
    const left = t.offsetLeft;
    const width = t.offsetWidth;
    x.target = left;
    w.target = width;
    if (snap || reduced) {
      x.snap(left);
      w.snap(width);
    }
    tabs.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
  };
  tabs.forEach((b, i) => b.addEventListener("click", () => place(i)));
  requestAnimationFrame(() => place(0, true));
  window.addEventListener("resize", () => place(active, true));

  updaters.push((dt) => {
    x.step(dt);
    w.step(dt);
    // Stretch along travel direction, proportional to speed
    const [sx, sy] = squashStretch(Math.abs(x.velocity), 0.00045, 0.22);
    ind.style.transform = `translateX(${x.value.toFixed(2)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    ind.style.width = `${w.value.toFixed(2)}px`;
  });
}

/* ------------------------------------------------------------------ */
/* 2. Spotlight nav — volumetric cone sweeps to the active item        */
/* ------------------------------------------------------------------ */
function spotlight(root) {
  const items = $$("button", root);
  const cone = $(".spot-cone", root);
  const glow = $(".spot-glow", root);
  const x = new Spring(0, { stiffness: 220, damping: 20 });
  const gx = new Spring(0, { stiffness: 120, damping: 18 }); // delayed glow
  let active = 0;
  const place = (i, snap) => {
    active = i;
    const c = items[i].offsetLeft + items[i].offsetWidth / 2;
    x.target = c;
    gx.target = c;
    if (snap || reduced) {
      x.snap(c);
      gx.snap(c);
    }
    items.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
  };
  items.forEach((b, i) => b.addEventListener("click", () => place(i)));
  requestAnimationFrame(() => place(0, true));
  window.addEventListener("resize", () => place(active, true));
  updaters.push((dt) => {
    x.step(dt);
    gx.step(dt);
    cone.style.transform = `translateX(${x.value.toFixed(2)}px)`;
    glow.style.transform = `translateX(${gx.value.toFixed(2)}px)`;
  });
}

/* ------------------------------------------------------------------ */
/* 3. Radial HUD — wedge rotates to the active icon with oscillation   */
/* ------------------------------------------------------------------ */
function radial(root) {
  const items = $$("button", root);
  const wedge = $(".hud-wedge", root);
  const n = items.length;
  const step = 360 / n;
  const rot = new Spring(0, { stiffness: 180, damping: 12 });
  const place = (i) => {
    // shortest-path rotation
    let target = i * step;
    const cur = rot.target;
    let d = ((target - cur + 540) % 360) - 180;
    rot.target = cur + d;
    if (reduced) rot.snap(rot.target);
    items.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
  };
  items.forEach((b, i) => {
    const a = ((i * step - 90) * Math.PI) / 180;
    const R = 78;
    b.style.left = `${110 + Math.cos(a) * R}px`;
    b.style.top = `${110 + Math.sin(a) * R}px`;
    b.addEventListener("click", () => place(i));
  });
  place(0);
  rot.snap(0);
  updaters.push((dt) => {
    rot.step(dt);
    wedge.style.transform = `rotate(${rot.value.toFixed(2)}deg)`;
  });
}

/* ------------------------------------------------------------------ */
/* 4. Elastic toggle — rubber-band indicator stretches between options */
/* ------------------------------------------------------------------ */
function elastic(root) {
  const opts = $$("button", root);
  const ind = $(".elastic-ind", root);
  const lead = new Spring(0, { stiffness: 380, damping: 26 });
  const trail = new Spring(0, { stiffness: 170, damping: 18 });
  let active = 0;
  const place = (i, snap) => {
    active = i;
    const l = opts[i].offsetLeft;
    const r = l + opts[i].offsetWidth;
    // leading edge = the edge in the direction of travel
    const movingRight = l > lead.target;
    lead.target = movingRight ? r : l;
    trail.target = movingRight ? l : r;
    if (snap || reduced) {
      lead.snap(lead.target);
      trail.snap(trail.target);
    }
    opts.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
  };
  opts.forEach((b, i) => b.addEventListener("click", () => place(i)));
  requestAnimationFrame(() => place(0, true));
  window.addEventListener("resize", () => place(active, true));
  updaters.push((dt) => {
    lead.step(dt);
    trail.step(dt);
    const left = Math.min(lead.value, trail.value);
    const width = Math.abs(lead.value - trail.value);
    ind.style.transform = `translateX(${left.toFixed(2)}px)`;
    ind.style.width = `${width.toFixed(2)}px`;
  });
}

/* ------------------------------------------------------------------ */
/* 5. Vertical sidebar — gradient line stretches on Y while sliding    */
/* ------------------------------------------------------------------ */
function sidebar(root) {
  const items = $$("button", root);
  const line = $(".side-line", root);
  const lead = new Spring(0, { stiffness: 360, damping: 26 });
  const trail = new Spring(0, { stiffness: 160, damping: 18 });
  let active = 0;
  const place = (i, snap) => {
    active = i;
    const t = items[i].offsetTop;
    const b = t + items[i].offsetHeight;
    const down = t > lead.target;
    lead.target = down ? b : t;
    trail.target = down ? t : b;
    if (snap || reduced) {
      lead.snap(lead.target);
      trail.snap(trail.target);
    }
    items.forEach((el, k) => el.setAttribute("aria-selected", String(k === i)));
  };
  items.forEach((b, i) => b.addEventListener("click", () => place(i)));
  requestAnimationFrame(() => place(0, true));
  updaters.push((dt) => {
    lead.step(dt);
    trail.step(dt);
    const top = Math.min(lead.value, trail.value);
    const h = Math.abs(lead.value - trail.value);
    line.style.transform = `translateY(${top.toFixed(2)}px)`;
    line.style.height = `${h.toFixed(2)}px`;
  });
}

/* ------------------------------------------------------------------ */
/* 6. Parallax tilt card — tilts toward the mouse, scan line sweeps    */
/* ------------------------------------------------------------------ */
function tilt(root) {
  const card = $(".tilt-card", root);
  const rx = new Spring(0, SPRING.gentle);
  const ry = new Spring(0, SPRING.gentle);
  const lift = new Spring(1, SPRING.gentle);
  root.addEventListener("pointermove", (e) => {
    const r = root.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    ry.target = nx * 22;
    rx.target = -ny * 18;
    lift.target = 1.03;
  });
  root.addEventListener("pointerleave", () => {
    rx.target = 0;
    ry.target = 0;
    lift.target = 1;
  });
  updaters.push((dt) => {
    rx.step(dt);
    ry.step(dt);
    lift.step(dt);
    if (reduced) return;
    card.style.transform = `rotateX(${rx.value.toFixed(2)}deg) rotateY(${ry.value.toFixed(2)}deg) scale(${lift.value.toFixed(3)})`;
  });
}

/* ------------------------------------------------------------------ */
document.querySelectorAll("[data-switcher]").forEach((el) => {
  ({ segmented, spotlight, radial, elastic, sidebar, tilt })[el.dataset.switcher](el);
});

/* Gallery preview mode */
if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");
