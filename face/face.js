/**
 * face/face.js — behaviour for the bot face.
 *
 * One requestAnimationFrame loop drives everything. Each animated property is a
 * number that eases toward a target (exponential damping for tracking, springs
 * for bouncy reactions), so transitions between states are always smooth.
 *
 * Expression priority (highest wins):
 *   surprised (click)  >  dizzy (fast cursor)  >  happy (cursor near face)
 *   >  forced mood (keys 1/2/3)  >  sleepy (long idle)  >  wander (idle)
 *   >  tracking the cursor
 */

import { Spring, clamp, damp, lerp, rand, smoothstep, watchReducedMotion } from "../shared/motion.js";

/* ------------------------------------------------------------------ */
/* Tunables                                                            */
/* ------------------------------------------------------------------ */
const CFG = {
  pupilRangeX: 15, // max pupil travel inside the eye (SVG units)
  pupilRangeY: 24,
  lookDistance: 260, // cursor distance (SVG units) at which the gaze saturates
  headTiltDeg: 5,
  headShift: 7,
  idleWanderAfter: 3.5, // seconds without input → eyes start looking around
  idleSleepAfter: 11, // seconds without input → sleepy
  nearRadius: 1.25, // "near the face" = within 1.25 × head radius
  dizzySpeed: 2600, // cursor speed (px/s) that triggers dizziness
  dizzyHold: 1.6, // seconds dizziness lasts after the last fast move
  surprisedHold: 1.1,
};

const THEMES = ["mono", "aurora", "ember"];
const MOODS = ["auto", "happy", "sleepy"];

/* ------------------------------------------------------------------ */
/* DOM                                                                 */
/* ------------------------------------------------------------------ */
const svg = document.getElementById("bot");
const el = {
  head: document.getElementById("head"),
  shadow: document.getElementById("shadow"),
  eyeL: document.getElementById("eyeL"),
  eyeR: document.getElementById("eyeR"),
  pupilL: document.getElementById("pupilL"),
  pupilR: document.getElementById("pupilR"),
  lidWinL: document.getElementById("lidWinRectL"),
  lidWinR: document.getElementById("lidWinRectR"),
  closedLines: [...document.querySelectorAll(".closed-line")],
  pupilNormal: [...document.querySelectorAll(".pupil-normal")],
  spirals: [...document.querySelectorAll(".pupil-spiral")],
  happyL: document.querySelector("#eyeL .happy-eye"),
  happyR: document.querySelector("#eyeR .happy-eye"),
  shapeL: document.querySelector("#eyeL .eye-shape"),
  shapeR: document.querySelector("#eyeR .eye-shape"),
  smile: document.getElementById("mouthSmile"),
  mouthO: document.getElementById("mouthO"),
  zzz: document.getElementById("zzz"),
  zs: [...document.querySelectorAll("#zzz .z")],
  hint: document.getElementById("hint"),
};

let reduced = watchReducedMotion((v) => (reduced = v));

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */
const pointer = { x: innerWidth / 2, y: innerHeight / 2, seen: false };
let lastInput = performance.now() / 1000;
let pointerSpeed = 0; // px/s, smoothed
let lastPointerSample = null;
let dizzyUntil = 0;
let surprisedUntil = 0;
let themeIndex = 0;
let moodIndex = 0;

function noteInput(now) {
  lastInput = now;
}

function onPointerMove(e, now) {
  if (lastPointerSample) {
    const dt = Math.max(1 / 240, now - lastPointerSample.t);
    const d = Math.hypot(e.clientX - lastPointerSample.x, e.clientY - lastPointerSample.y);
    pointerSpeed = lerp(pointerSpeed, d / dt, 0.35);
    if (pointerSpeed > CFG.dizzySpeed && !reduced) dizzyUntil = now + CFG.dizzyHold;
  }
  lastPointerSample = { x: e.clientX, y: e.clientY, t: now };
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.seen = true;
  noteInput(now);
}

window.addEventListener("pointermove", (e) => onPointerMove(e, performance.now() / 1000), { passive: true });
window.addEventListener("pointerdown", (e) => {
  const now = performance.now() / 1000;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.seen = true;
  noteInput(now);
  triggerSurprise(now); // click / tap anywhere → surprised bounce
  hideHint();
});
window.addEventListener("pointerleave", () => (lastPointerSample = null));

function triggerSurprise(now) {
  surprisedUntil = now + CFG.surprisedHold;
  if (!reduced) {
    bounce.velocity -= 2.2; // squash up a touch…
    bounce.target = 1;
  }
}

/* Keyboard: 1/2/3 moods, T theme */
window.addEventListener("keydown", (e) => {
  noteInput(performance.now() / 1000);
  if (["1", "2", "3"].includes(e.key)) moodIndex = Number(e.key) - 1;
  if (e.key.toLowerCase() === "t") {
    themeIndex = (themeIndex + 1) % THEMES.length;
    document.body.dataset.theme = THEMES[themeIndex];
  }
});

let hintHidden = false;
function hideHint() {
  if (hintHidden) return;
  hintHidden = true;
  setTimeout(() => el.hint.classList.add("is-hidden"), 4000);
}
window.addEventListener("pointermove", hideHint, { once: true, passive: true });

/* ------------------------------------------------------------------ */
/* Animated values                                                     */
/* ------------------------------------------------------------------ */
const gaze = { x: 0, y: 0 }; // -1..1 where the eyes look
const head = { x: 0, y: 0, tilt: 0 };
const bounce = new Spring(1, { stiffness: 220, damping: 11 }); // head scale (click bounce)
const expr = {
  lid: 0, // 0 open … 1 closed (sleepy / blink overlay handled separately)
  happy: 0, // 0 normal eyes … 1 ^ ^ eyes
  wide: 0, // surprised / dizzy: bigger eyes, smaller pupils
  mouthSmile: 0.35, // smile curvature
  mouthO: 0, // surprised "o"
  zzz: 0,
  dizzy: 0, // spiral pupils + head wobble
};
let blink = 0; // 0..1 blink closure

/* Blink scheduler: random interval, occasionally a double blink */
const blinker = {
  next: rand(1.5, 4),
  t: 0,
  active: false,
  queue: 0,
  update(dt, time, allow) {
    if (!this.active) {
      this.t += dt;
      if (allow && this.t > this.next) {
        this.active = true;
        this.t = 0;
        this.queue = Math.random() < 0.22 ? 1 : 0; // double blink
      }
      blink = damp(blink, 0, 30, dt);
      return;
    }
    this.t += dt;
    const close = 0.07, hold = 0.04, open = 0.13;
    const total = close + hold + open;
    if (this.t < close) blink = smoothstep(this.t / close);
    else if (this.t < close + hold) blink = 1;
    else if (this.t < total) blink = 1 - smoothstep((this.t - close - hold) / open);
    else {
      blink = 0;
      this.active = false;
      this.t = 0;
      if (this.queue > 0) {
        this.queue--;
        this.next = 0.12;
      } else {
        this.next = rand(2.2, 6);
      }
    }
  },
};

/* Wander scheduler: pick a new random gaze point every so often while idle */
const wander = {
  x: 0,
  y: 0,
  next: 0,
  update(time) {
    if (time > this.next) {
      const a = rand(0, Math.PI * 2);
      const r = rand(0.35, 1);
      this.x = Math.cos(a) * r;
      this.y = Math.sin(a) * r * 0.6;
      this.next = time + rand(1.2, 2.8);
    }
  },
};

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */
/** Convert a client (page) point to SVG user units. */
function toSvg(x, y) {
  const pt = svg.createSVGPoint();
  pt.x = x;
  pt.y = y;
  const m = svg.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : { x: 200, y: 205 };
}

const FACE_CENTER = { x: 200, y: 205 };
const HEAD_RADIUS = 150;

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
  const mood = MOODS[moodIndex];

  /* --- Where is the cursor relative to the face? --- */
  const p = toSvg(pointer.x, pointer.y);
  const dx = p.x - FACE_CENTER.x;
  const dy = p.y - FACE_CENTER.y;
  const dist = Math.hypot(dx, dy);
  const near = pointer.seen && dist < HEAD_RADIUS * CFG.nearRadius;

  /* --- Decide the expression --- */
  const surprised = now < surprisedUntil;
  const dizzy = !surprised && now < dizzyUntil;
  const forced = mood !== "auto"; // a key-selected mood wins over cursor proximity
  const happy = !surprised && !dizzy && (mood === "happy" || (!forced && near));
  const sleepy = !surprised && !dizzy && !happy && (mood === "sleepy" || (!forced && idle > CFG.idleSleepAfter));
  const wandering = !surprised && !dizzy && !happy && !sleepy && !forced && idle > CFG.idleWanderAfter;

  /* --- Gaze target --- */
  let gx = 0, gy = 0;
  if (dizzy && !reduced) {
    // Eyes roll in a circle
    gx = Math.cos(time * 9) * 0.9;
    gy = Math.sin(time * 9) * 0.7;
  } else if (wandering && !reduced) {
    wander.update(time);
    gx = wander.x;
    gy = wander.y;
  } else if (sleepy) {
    gx = 0;
    gy = 0.5; // glance down a little
  } else if (pointer.seen) {
    // Direction to cursor, saturating with distance (clamped to the unit disc)
    const k = Math.min(1, dist / CFG.lookDistance) / (dist || 1);
    gx = dx * k;
    gy = dy * k;
  }
  const gazeSpeed = dizzy ? 14 : wandering ? 3 : 9;
  gaze.x = damp(gaze.x, gx, gazeSpeed, dt);
  gaze.y = damp(gaze.y, gy, gazeSpeed, dt);

  /* --- Expression targets --- */
  const tHappy = happy ? 1 : 0;
  const tWide = surprised ? 1 : dizzy ? 0.6 : 0;
  let tLid = 0;
  if (sleepy) tLid = 0.55;
  if (happy) tLid = 0;

  expr.happy = damp(expr.happy, tHappy, 10, dt);
  expr.wide = damp(expr.wide, tWide, surprised ? 22 : 10, dt);
  expr.lid = damp(expr.lid, tLid, sleepy ? 2.2 : 6, dt);
  expr.mouthSmile = damp(expr.mouthSmile, happy ? 1 : sleepy ? 0.1 : surprised ? 0 : 0.35, 8, dt);
  expr.mouthO = damp(expr.mouthO, surprised ? 1 : 0, 16, dt);
  expr.zzz = damp(expr.zzz, sleepy ? 1 : 0, 3, dt);
  expr.dizzy = damp(expr.dizzy, dizzy ? 1 : 0, 10, dt);

  blinker.update(dt, time, !surprised && expr.happy < 0.5);

  /* --- Head motion: parallax + breathing + bounce --- */
  const breathe = reduced ? 0 : Math.sin(time * (sleepy ? 0.9 : 1.5));
  const parallax = reduced ? 0 : 1;
  head.x = damp(head.x, gaze.x * CFG.headShift * parallax, 5, dt);
  head.y = damp(head.y, gaze.y * CFG.headShift * 0.6 * parallax, 5, dt);
  head.tilt = damp(head.tilt, gaze.x * CFG.headTiltDeg * parallax, 5, dt);

  if (reduced) bounce.snap(1);
  else bounce.step(dt);
  const wobble = reduced ? 0 : Math.sin(time * 22) * 3.5 * expr.dizzy; // dizzy head shake
  const floatY = breathe * (sleepy ? 2.5 : 4);
  const scale = bounce.value * (1 + breathe * 0.006);

  el.head.setAttribute(
    "transform",
    `translate(${(200 + head.x).toFixed(2)} ${(205 + head.y + floatY).toFixed(2)}) ` +
      `rotate(${(head.tilt + wobble).toFixed(2)}) scale(${scale.toFixed(4)}) translate(-200 -205)`
  );
  // Shadow shrinks as the head floats up
  const shadowScale = 1 - breathe * 0.05;
  el.shadow.setAttribute("transform", `translate(200 412) scale(${shadowScale.toFixed(3)}) translate(-200 -412)`);

  /* --- Eyes --- */
  const lidAmount = clamp(Math.max(expr.lid, blink), 0, 1);
  const wideScale = 1 + expr.wide * 0.16;
  // Re-centre the scale on each eye
  el.eyeL.setAttribute("transform", `translate(145 202) scale(${wideScale.toFixed(3)}) translate(-145 -202)`);
  el.eyeR.setAttribute("transform", `translate(255 202) scale(${wideScale.toFixed(3)}) translate(-255 -202)`);

  // Lid window slides down from the top of the eye (y=150). Its top edge = the lid line.

  // Fully closed → show a soft closed-eye line (blink / deep sleep)
  const closed = smoothstep((lidAmount - 0.8) / 0.2) * (1 - expr.happy);
  for (const c of el.closedLines) c.setAttribute("opacity", (closed * 0.9).toFixed(3));

  // Happy ^ ^ eyes crossfade with the pill eyes
  const happyO = expr.happy;
  // Pop the ^ ^ arcs in with scale (no opacity fade → no muddy grey in-between)
  const happyScale = lerp(0.55, 1, happyO);
  el.happyL.setAttribute("transform", `translate(145 200) scale(${happyScale.toFixed(3)}) translate(-145 -200)`);
  el.happyR.setAttribute("transform", `translate(255 200) scale(${happyScale.toFixed(3)}) translate(-255 -200)`);
  // Hidden (not just transparent) while inactive so the glow filter doesn't blur it into a halo
  // Arcs appear only once the pill eyes are fully tucked away (no overlap)
  const happyVis = happyO > 0.45 ? "visible" : "hidden";
  el.happyL.style.visibility = happyVis;
  el.happyR.style.visibility = happyVis;
  // Pill eyes collapse downward into the lid as happiness grows
  const happyLid = smoothstep(happyO / 0.4);
  el.lidWinL.setAttribute("y", (150 + 110 * Math.max(lidAmount, happyLid)).toFixed(2));
  el.lidWinR.setAttribute("y", (150 + 110 * Math.max(lidAmount, happyLid)).toFixed(2));

  /* --- Pupils --- */
  const pupilScale = (1 - expr.wide * 0.35) * (1 - happyO);
  const px = gaze.x * CFG.pupilRangeX;
  const py = gaze.y * CFG.pupilRangeY * (1 - lidAmount * 0.5);
  // Dizzy: pupils shrink and pulse instead of a spiral
  const dizzyPulse = 1 - expr.dizzy * (0.45 + 0.1 * Math.sin(time * 18));
  for (const [pupil, cx] of [
    [el.pupilL, 145],
    [el.pupilR, 255],
  ]) {
    pupil.setAttribute(
      "transform",
      `translate(${px.toFixed(2)} ${py.toFixed(2)}) translate(${cx} 202) scale(${(pupilScale * dizzyPulse).toFixed(3)}) translate(${-cx} -202)`
    );
  }

  /* --- Mouth: morph the smile curve, crossfade to an "o" --- */
  const curve = lerp(2, 22, expr.mouthSmile); // control-point depth
  const halfW = lerp(22, 32, expr.mouthSmile);
  el.smile.setAttribute("d", `M${200 - halfW} 286 Q200 ${(286 + curve).toFixed(2)} ${200 + halfW} 286`);
  el.smile.setAttribute("opacity", (0.85 * Math.pow(1 - expr.mouthO, 4) * (sleepy ? 0.6 : 1)).toFixed(3));
  el.mouthO.setAttribute("opacity", expr.mouthO.toFixed(3));
  const oScale = 0.6 + expr.mouthO * 0.4;
  el.mouthO.setAttribute("transform", `translate(200 292) scale(${oScale.toFixed(3)}) translate(-200 -292)`);

  /* --- Sleep z z z --- */
  el.zzz.setAttribute("opacity", expr.zzz.toFixed(3));
  el.zs.forEach((z, i) => {
    const ph = (time * 0.6 + i * 0.33) % 1;
    const rise = reduced ? 0 : ph * 14;
    z.setAttribute("transform", `translate(0 ${(-rise).toFixed(2)})`);
    z.setAttribute("opacity", reduced ? 1 : (Math.sin(ph * Math.PI)).toFixed(3));
  });

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

/* Expose a tiny API for debugging / embedding (optional). */
window.botFace = {
  surprise: () => triggerSurprise(performance.now() / 1000),
  setMood: (name) => (moodIndex = Math.max(0, MOODS.indexOf(name))),
  setTheme: (name) => {
    const i = THEMES.indexOf(name);
    if (i >= 0) document.body.dataset.theme = THEMES[(themeIndex = i)];
  },
};

if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");

/* Desktop companion mode: the Electron shell forwards the GLOBAL cursor
   position (relative to this window) so the eyes follow it anywhere on screen. */
if (window.desktop?.onCursor) {
  window.desktop.onCursor(({ x, y }) => {
    pointer.x = x;
    pointer.y = y;
    pointer.seen = true;
    noteInput(performance.now() / 1000);
  });
}
