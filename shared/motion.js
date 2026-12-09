/**
 * shared/motion.js — tiny, dependency-free motion helpers.
 *
 * Used by every component in this repo (the bot face today, overlays later).
 * All helpers are frame-rate independent: pass the real `dt` in seconds so a
 * 120 Hz display and a 30 Hz display animate at the same speed.
 */

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (min, max) => min + Math.random() * (max - min);

/** Smooth 0→1 curve (Hermite). */
export const smoothstep = (t) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Exponential smoothing toward a target.
 * `lambda` is the speed (higher = snappier). Equivalent to lerp with a
 * dt-corrected factor, so it never overshoots and never depends on fps.
 */
export function damp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Damped spring (semi-implicit Euler). Keeps position + velocity, so it can
 * overshoot and settle — great for bounces and "physical" UI.
 *
 *   const s = new Spring(0, { stiffness: 170, damping: 14 });
 *   s.target = 1;
 *   s.step(dt);
 *   element.style.transform = `scale(${s.value})`;
 */
export class Spring {
  constructor(value = 0, { stiffness = 170, damping = 26, mass = 1 } = {}) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
    this.mass = mass;
  }

  /** Advance the simulation. Sub-steps keep stiff springs stable on slow frames. */
  step(dt) {
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
      this.velocity += (force / this.mass) * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }

  /** Jump instantly (e.g. on reduced motion or reset). */
  snap(value) {
    this.value = this.target = value;
    this.velocity = 0;
  }
}

/** Live `prefers-reduced-motion` flag with change notifications. */
export function watchReducedMotion(onChange) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handler = () => onChange(mq.matches);
  mq.addEventListener?.("change", handler);
  return mq.matches;
}

/* ------------------------------------------------------------------ */
/* Presets                                                             */
/* ------------------------------------------------------------------ */
export const SPRING = {
  snappy: { stiffness: 400, damping: 28 },
  bouncy: { stiffness: 320, damping: 16 },
  gentle: { stiffness: 170, damping: 26 },
  island: { stiffness: 420, damping: 26 }, // dot-collapse morphs
};

/** Create a spring from a preset name (or a config object). */
export function spring(value = 0, preset = "gentle") {
  return new Spring(value, typeof preset === "string" ? SPRING[preset] : preset);
}

/** Two coupled springs (x, y) — positions, sizes, 2-D offsets. */
export class Spring2 {
  constructor(x = 0, y = 0, preset = "gentle") {
    this.x = spring(x, preset);
    this.y = spring(y, preset);
  }
  set target([x, y]) {
    this.x.target = x;
    this.y.target = y;
  }
  get target() {
    return [this.x.target, this.y.target];
  }
  step(dt) {
    this.x.step(dt);
    this.y.step(dt);
    return [this.x.value, this.y.value];
  }
  snap(x, y = x) {
    this.x.snap(x);
    this.y.snap(y);
  }
}

/**
 * Volume-preserving squash & stretch from a velocity.
 * Returns [scaleX, scaleY]; fast rightward motion stretches X and squashes Y.
 * `amount` controls how strongly velocity deforms the shape.
 */
export function squashStretch(velocity, amount = 0.0006, max = 0.35) {
  const s = clamp(velocity * amount, -max, max);
  const sx = 1 + s;
  return [sx, 1 / sx];
}

/**
 * Spring-driven numeric counter rendered with tabular figures so the layout
 * never shifts. Usage:
 *   const t = new Ticker(el, 0, { format: (v) => Math.round(v).toLocaleString() });
 *   t.set(8421);  t.step(dt);
 */
export class Ticker {
  constructor(el, value = 0, { format = (v) => Math.round(v).toString(), preset = "gentle" } = {}) {
    this.el = el;
    this.spring = spring(value, preset);
    this.format = format;
    this.el.style.fontVariantNumeric = "tabular-nums";
    this.render();
  }
  set(target) {
    this.spring.target = target;
  }
  step(dt) {
    this.spring.step(dt);
    this.render();
  }
  render() {
    const text = this.format(this.spring.value);
    if (this.el.textContent !== text) this.el.textContent = text;
  }
}

/**
 * Shared animation loop. Registers callbacks that receive dt (s) and t (s).
 * Pauses automatically while the tab is hidden.
 */
const tickers = new Set();
let loopRunning = false;
let lastT = 0;
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = clamp(now - lastT, 0, 1 / 20);
  lastT = now;
  for (const fn of tickers) fn(dt, now);
  if (tickers.size) requestAnimationFrame(frame);
  else loopRunning = false;
}
export function loop(fn) {
  tickers.add(fn);
  if (!loopRunning) {
    loopRunning = true;
    lastT = performance.now() / 1000;
    requestAnimationFrame(frame);
  }
  return () => tickers.delete(fn);
}
