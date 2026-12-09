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
