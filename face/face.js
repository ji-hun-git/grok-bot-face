/**
 * face/face.js — brings the bot's avatar to life.
 *
 * The body outline is the traced avatar (shape.js). Every frame the outline
 * points are offset along their outward normals (jelly breathing + per-lobe
 * wobble) and turned back into a smooth closed Catmull-Rom path.
 *
 * Everything that moves is driven by the shared spring solver
 * (shared/motion.js) inside one requestAnimationFrame loop:
 *   - eyes: both capsules glide together toward the cursor (tilt preserved)
 *   - body: subtle lean / rotation toward the cursor
 *   - blink: capsules squash along their short axis into thin tilted lines
 *   - click: squash-and-stretch bounce
 *   - hover: eyes widen slightly
 *   - fast cursor: jiggle
 *   - long idle: sleepy short dashes; any movement wakes it up
 */

import { Spring, Spring2, spring, clamp, lerp, rand, damp, watchReducedMotion } from "../shared/motion.js";
import { OUTLINE, CENTER, EYES } from "./shape.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const CFG = {
  eyeTravel: 34, // max eye offset inside the blob (avatar units)
  lookDistance: 420, // cursor distance at which the gaze saturates
  leanShift: 9, // body translation toward cursor
  leanDeg: 4.5, // body rotation toward cursor
  idleWanderAfter: 4,
  idleSleepAfter: 12,
  hoverRadius: 1.05, // × body radius
  jiggleSpeed: 2400, // px/s
  jiggleHold: 1.2,
  breathPeriod: 3.6,
};

let reduced = watchReducedMotion((v) => (reduced = v));

/* ------------------------------------------------------------------ */
/* Geometry: outline points, outward normals, angles around the centre  */
/* ------------------------------------------------------------------ */
const N = OUTLINE.length;
const base = OUTLINE.map(([x, y]) => ({ x, y }));
const cx = CENTER[0];
const cy = CENTER[1];

// Signed area → orientation (screen coords, y down)
let area = 0;
for (let i = 0; i < N; i++) {
  const a = base[i];
  const b = base[(i + 1) % N];
  area += a.x * b.y - b.x * a.y;
}
const orient = Math.sign(area); // -1 for clockwise in y-down? tested visually

const normals = base.map((p, i) => {
  const prev = base[(i - 1 + N) % N];
  const next = base[(i + 1) % N];
  const tx = next.x - prev.x;
  const ty = next.y - prev.y;
  const len = Math.hypot(tx, ty) || 1;
  // perpendicular; choose the one pointing away from the centre
  let nx = ty / len;
  let ny = -tx / len;
  if ((p.x - cx) * nx + (p.y - cy) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: nx, y: ny, angle: Math.atan2(p.y - cy, p.x - cx) };
});
void orient;

/** Closed Catmull-Rom → cubic Bézier path through the given points. */
function smoothClosedPath(pts) {
  const n = pts.length;
  let d = `M${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d + "Z";
}

/* ------------------------------------------------------------------ */
/* DOM                                                                 */
/* ------------------------------------------------------------------ */
const svg = document.getElementById("bot");
const blob = document.getElementById("blob");
const body = document.getElementById("body");
const eyesG = document.getElementById("eyes");
const shadow = document.getElementById("shadow");
const eyeEls = [document.getElementById("eyeL"), document.getElementById("eyeR")];
eyeEls.forEach((g, i) => g.querySelector("path").setAttribute("d", EYES[i].d));

const params = new URLSearchParams(location.search);
if (params.has("embed")) document.documentElement.classList.add("embed");
if (params.has("desktop")) document.documentElement.classList.add("desktop");
const frozen = params.has("still"); // ?still=1 → exact resting avatar (for comparisons)

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */
const pointer = { x: innerWidth / 2, y: innerHeight / 2, seen: false, inside: false };
let lastInput = performance.now() / 1000;
let pointerSpeed = 0;
let lastSample = null;
let jiggleUntil = 0;
let forcedSleepy = false;

function sampleSpeed(x, y, now) {
  if (lastSample) {
    const dt = Math.max(1 / 240, now - lastSample.t);
    const d = Math.hypot(x - lastSample.x, y - lastSample.y);
    pointerSpeed = lerp(pointerSpeed, d / dt, 0.35);
    if (pointerSpeed > CFG.jiggleSpeed && !reduced) jiggleUntil = now + CFG.jiggleHold;
  }
  lastSample = { x, y, t: now };
}

window.addEventListener(
  "pointermove",
  (e) => {
    const now = performance.now() / 1000;
    sampleSpeed(e.clientX, e.clientY, now);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.seen = true;
    lastInput = now;
  },
  { passive: true }
);
window.addEventListener("pointerleave", () => (lastSample = null));

window.addEventListener("pointerdown", (e) => {
  const now = performance.now() / 1000;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.seen = true;
  lastInput = now;
  bounce();
  hideHint();
});

window.addEventListener("keydown", (e) => {
  lastInput = performance.now() / 1000;
  if (e.key.toLowerCase() === "s") forcedSleepy = !forcedSleepy;
});

let hintHidden = false;
function hideHint() {
  if (hintHidden) return;
  hintHidden = true;
  setTimeout(() => document.getElementById("hint")?.classList.add("is-hidden"), 4000);
}

/* ------------------------------------------------------------------ */
/* Springs                                                             */
/* ------------------------------------------------------------------ */
const gaze = new Spring2(0, 0, "gentle"); // -1..1 gaze direction
const lean = new Spring2(0, 0, "gentle"); // body lean
const rot = spring(0, "gentle"); // body rotation (deg)
const sqX = spring(1, { stiffness: 260, damping: 12 }); // squash & stretch
const sqY = spring(1, { stiffness: 260, damping: 12 });
const jiggle = spring(0, { stiffness: 180, damping: 9 }); // jiggle amount 0..1
const eyeOpen = spring(1, { stiffness: 520, damping: 30 }); // 1 open … 0 closed (blink)
const sleepy = spring(0, { stiffness: 60, damping: 14 }); // 0 awake … 1 sleepy
const widen = spring(1, "snappy"); // hover widen

function bounce() {
  if (reduced) return;
  // squash down, then spring back with overshoot (stretch)
  sqY.velocity -= 3.2;
  sqX.velocity += 2.4;
}

/* Blink scheduler: random intervals, occasional double blink */
const blinker = {
  next: rand(1.8, 4.5),
  t: 0,
  active: false,
  queue: 0,
  update(dt, allow) {
    if (!this.active) {
      this.t += dt;
      if (allow && this.t > this.next) {
        this.active = true;
        this.t = 0;
        this.queue = Math.random() < 0.22 ? 1 : 0;
        eyeOpen.target = 0.06;
      }
      return;
    }
    this.t += dt;
    if (this.t > 0.09) {
      eyeOpen.target = 1;
      if (this.t > 0.2) {
        this.active = false;
        this.t = 0;
        if (this.queue > 0) {
          this.queue--;
          this.next = 0.1;
        } else this.next = rand(2.4, 6.5);
      }
    }
  },
};

/* Idle wander */
const wander = { x: 0, y: 0, next: 0 };
function updateWander(time) {
  if (time > wander.next) {
    const a = rand(0, Math.PI * 2);
    const r = rand(0.3, 0.9);
    wander.x = Math.cos(a) * r;
    wander.y = Math.sin(a) * r * 0.6;
    wander.next = time + rand(1.4, 3);
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function toSvg(x, y) {
  const pt = svg.createSVGPoint();
  pt.x = x;
  pt.y = y;
  const m = svg.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : { x: cx, y: cy };
}

const pts = base.map((p) => ({ x: p.x, y: p.y }));

/* ------------------------------------------------------------------ */
/* Main loop                                                           */
/* ------------------------------------------------------------------ */
let prev = performance.now() / 1000;
const start = prev;

function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = clamp(now - prev, 0, 1 / 20);
  prev = now;
  const time = now - start;
  const idle = now - lastInput;

  const p = toSvg(pointer.x, pointer.y);
  const dx = p.x - cx;
  const dy = p.y - cy;
  const dist = Math.hypot(dx, dy);
  const hover = pointer.seen && dist < 235 * CFG.hoverRadius;

  const isSleepy = forcedSleepy || idle > CFG.idleSleepAfter;
  const wandering = !isSleepy && idle > CFG.idleWanderAfter;

  /* --- Gaze --- */
  let gx = 0;
  let gy = 0;
  if (wandering && !reduced) {
    updateWander(time);
    gx = wander.x;
    gy = wander.y;
  } else if (isSleepy) {
    gx = 0;
    gy = 0.25;
  } else if (pointer.seen) {
    const k = Math.min(1, dist / CFG.lookDistance) / (dist || 1);
    gx = dx * k;
    gy = dy * k;
  }
  gaze.target = [gx, gy];
  gaze.step(dt);

  /* --- Body lean / rotation toward cursor --- */
  lean.target = reduced ? [0, 0] : [gx * CFG.leanShift, gy * CFG.leanShift * 0.6];
  lean.step(dt);
  rot.target = reduced ? 0 : gx * CFG.leanDeg;
  rot.step(dt);

  /* --- Squash & stretch + jiggle --- */
  sqX.step(dt);
  sqY.step(dt);
  jiggle.target = now < jiggleUntil && !reduced ? 1 : 0;
  jiggle.step(dt);
  const jig = jiggle.value;
  const jigX = Math.sin(time * 47) * 5 * jig;
  const jigY = Math.cos(time * 39) * 4 * jig;
  const jigR = Math.sin(time * 43) * 3 * jig;

  /* --- Eye states --- */
  blinker.update(dt, !isSleepy && !reduced);
  if (isSleepy) eyeOpen.target = 1;
  eyeOpen.step(dt);
  sleepy.target = isSleepy ? 1 : 0;
  sleepy.step(dt);
  widen.target = hover && !isSleepy ? 1.09 : 1;
  widen.step(dt);

  /* --- Body outline: breathing + lobe wobble --- */
  const motion = reduced || frozen ? 0 : 1;
  const breath = Math.sin((time * Math.PI * 2) / CFG.breathPeriod);
  const breathAmt = 3.2 * motion; // uniform "inhale"
  for (let i = 0; i < N; i++) {
    const n = normals[i];
    // 4 lobes: each lobe swells/relaxes with its own phase
    const lobe = Math.sin(time * 1.35 + n.angle * 4) * 2.6 + Math.sin(time * 0.8 - n.angle * 2 + 1.3) * 1.4;
    const off = breath * breathAmt + lobe * motion + jig * Math.sin(time * 30 + n.angle * 3) * 3;
    pts[i].x = base[i].x + n.x * off;
    pts[i].y = base[i].y + n.y * off;
  }
  blob.setAttribute("d", smoothClosedPath(pts));

  /* --- Body transform --- */
  const float = Math.sin((time * Math.PI * 2) / CFG.breathPeriod + 0.6) * 3 * motion;
  const sx = sqX.value;
  const sy = sqY.value;
  body.setAttribute(
    "transform",
    `translate(${(cx + lean.x.value + jigX).toFixed(2)} ${(cy + lean.y.value + float + jigY).toFixed(2)}) ` +
      `rotate(${(rot.value + jigR).toFixed(3)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) ` +
      `translate(${-cx} ${-cy})`
  );
  // shadow follows squash (wider when squashed)
  shadow.setAttribute("rx", (170 * (2 - sy) * (1 + breath * 0.015 * motion)).toFixed(2));
  shadow.setAttribute("opacity", clamp(0.9 - (1 - sy) * 1.5, 0.5, 1).toFixed(3));

  /* --- Eyes --- */
  const ex = gaze.x.value * CFG.eyeTravel;
  const ey = gaze.y.value * CFG.eyeTravel * 0.8;
  eyesG.setAttribute("transform", `translate(${ex.toFixed(2)} ${ey.toFixed(2)})`);

  // Blink: squash along the capsule's short axis → thin tilted line.
  // Sleepy: shrink along the long axis → short dash.
  const open = clamp(eyeOpen.value, 0.04, 1.15);
  const sl = clamp(sleepy.value, 0, 1);
  const shortAxis = open * (1 - 0.25 * sl) * widen.value;
  const longAxis = (1 - 0.62 * sl) * widen.value * (1 + (1 - open) * 0.08);
  for (let i = 0; i < 2; i++) {
    const e = EYES[i];
    // slight per-eye offset so sleepy eyes droop
    const droop = sl * 10;
    // Work in the capsule's own frame: local x = short axis (thickness), local y = long axis.
    eyeEls[i].setAttribute(
      "transform",
      `translate(${e.cx} ${(e.cy + droop).toFixed(2)}) rotate(${e.rot}) scale(${shortAxis.toFixed(4)} ${longAxis.toFixed(4)}) rotate(${-e.rot}) translate(${-e.cx} ${-e.cy})`
    );
  }

  requestAnimationFrame(frame);
}

if (frozen) {
  blob.setAttribute("d", smoothClosedPath(base));
} else {
  requestAnimationFrame(frame);
}

/* Expose a tiny API for debugging / embedding. */
window.botFace = {
  bounce,
  setSleepy: (v) => (forcedSleepy = !!v),
};

/* Desktop companion mode: the Electron shell forwards the GLOBAL cursor
   position (relative to this window) so the eyes follow it anywhere. */
if (window.desktop?.onCursor) {
  window.desktop.onCursor(({ x, y }) => {
    const now = performance.now() / 1000;
    sampleSpeed(x, y, now);
    // Polling sends a position every frame; only real movement counts as activity.
    if (Math.hypot(x - pointer.x, y - pointer.y) > 1.5 || !pointer.seen) lastInput = now;
    pointer.x = x;
    pointer.y = y;
    pointer.seen = true;
  });
}
