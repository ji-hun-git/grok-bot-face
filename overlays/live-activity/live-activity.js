/**
 * Live Activity pill — Dynamic-Island-style morphing pill with 13 variants.
 *
 * Morph sequence between variants (the "dot collapse"):
 *   1. content fades/scales out quickly
 *   2. pill springs down to a small dot (island spring, slight overshoot)
 *   3. brief pause at the dot
 *   4. content of the next variant is swapped in
 *   5. pill springs out to the new content size with overshoot
 *
 * The pill's width/height are real layout sizes driven by two springs, so the
 * rounded ends stay perfectly circular (no transform scaling artefacts).
 */

import { Spring, SPRING, clamp, loop, watchReducedMotion } from "../../shared/motion.js";

/* ------------------------------------------------------------------ */
/* Icons (original, simple line/solid glyphs)                          */
/* ------------------------------------------------------------------ */
const ICONS = {
  charging: `<svg viewBox="0 0 24 24"><path class="bolt" d="M13.2 2 4.8 13.4h5.6L9.6 22l8.8-11.8h-5.8z" fill="#00e6a0"/></svg>`,
  coffee: `<svg viewBox="0 0 24 24">
      <g class="vapor" fill="none" stroke="#ffb340" stroke-width="1.6" stroke-linecap="round">
        <path d="M9 7c-1-1.2 1-2.2 0-3.6"/><path d="M13 7c-1-1.2 1-2.2 0-3.6"/>
      </g>
      <path d="M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" fill="#ff9f0a"/>
      <path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17" fill="none" stroke="#ff9f0a" stroke-width="1.8"/>
    </svg>`,
  flight: `<svg viewBox="0 0 24 24"><path class="plane" d="M21 3 3 10.5l7.2 2.6L13 20.5 21 3z" fill="#0a84ff"/><path d="m10.2 13.1 4.3-4.4" stroke="#063e78" stroke-width="1.2"/></svg>`,
  weather: `<svg viewBox="0 0 24 24">
      <path d="M7 15.5a4 4 0 0 1 .6-7.95A5.5 5.5 0 0 1 18.2 9a3.3 3.3 0 0 1-.7 6.5z" fill="#bf5af2"/>
      <g class="rain" stroke="#d9a6ff" stroke-width="1.6" stroke-linecap="round"><path d="M8.5 18v2"/><path d="M12 18.5v2"/><path d="M15.5 18v2"/></g>
    </svg>`,
  score: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#ff9f0a" stroke-width="2"/><path class="score-arc" d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round"/></svg>`,
  voice: `<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="#0a84ff"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="#0a84ff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  heart: `<svg viewBox="0 0 24 24"><path class="heart" d="M12 20.5S3.5 15.4 3.5 9.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 2.4c0 6-8.5 11.1-8.5 11.1z" fill="#ff375f"/></svg>`,
  delivery: `<svg viewBox="0 0 24 24"><path d="M12 2.8 20.5 7v10L12 21.2 3.5 17V7z" fill="#d577ff"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v9.7" fill="none" stroke="#5b2370" stroke-width="1.3"/></svg>`,
  task: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="rgba(10,132,255,.25)" stroke-width="2.4"/><circle class="ring" cx="12" cy="12" r="9" fill="none" stroke="#0a84ff" stroke-width="2.4" stroke-linecap="round" transform="rotate(-90 12 12)"/></svg>`,
  cycling: `<svg viewBox="0 0 24 24" class="bike"><g fill="none" stroke="#ffd60a" stroke-width="1.7"><circle class="wheel" cx="5.5" cy="16" r="3.6"/><circle class="wheel" cx="18.5" cy="16" r="3.6"/><path d="M5.5 16 9 9h6l3.5 7M9 9l3.5 7H5.5M15 9l-1.5-3h-2"/></g></svg>`,
  racing: `<svg viewBox="0 0 24 24" class="car"><path d="M2.5 14.5c2-1 4-1.4 6-1.4l2.2-3.1h4.6l1.6 2.4c2 .1 3.6.6 4.6 1.4v1.7H2.5z" fill="#ff453a"/><circle cx="7" cy="16.5" r="2" fill="#1c1c1e" stroke="#ff453a" stroke-width="1"/><circle cx="17" cy="16.5" r="2" fill="#1c1c1e" stroke="#ff453a" stroke-width="1"/><path d="M3 12h4" stroke="#ff453a" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  transit: `<svg viewBox="0 0 24 24" class="train"><rect x="5" y="3" width="14" height="15" rx="4" fill="#30d158"/><rect x="7.5" y="6" width="9" height="5" rx="1.5" fill="#0b3d1c"/><circle cx="9" cy="14.5" r="1.2" fill="#0b3d1c"/><circle cx="15" cy="14.5" r="1.2" fill="#0b3d1c"/><path d="m8 18-2 3M16 18l2 3" stroke="#30d158" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  focus: `<svg viewBox="0 0 24 24"><circle class="lens lens-a" cx="9.5" cy="12" r="6.5" fill="#64d2ff" opacity=".75"/><circle class="lens lens-b" cx="14.5" cy="12" r="6.5" fill="#bf5af2" opacity=".75"/></svg>`,
};

/* Waveform / EKG / bars used as trailing micro-visuals */
const waveBars = (cls, n = 5) =>
  `<span class="bars ${cls}">${Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</span>`;
const ekg = `<svg class="ekg" viewBox="0 0 60 20" preserveAspectRatio="none"><path d="M0 10h12l3-6 4 12 4-9 3 3h34"/></svg>`;

/* ------------------------------------------------------------------ */
/* Variants                                                            */
/* ------------------------------------------------------------------ */
export const VARIANTS = [
  {
    id: "charging",
    icon: "charging",
    label: "Charging",
    trail: `<b class="v green">40m</b>`,
    expanded: { title: "Charging", sub: "40 min until full", big: "82%" },
  },
  {
    id: "coffee",
    icon: "coffee",
    label: "Coffee",
    trail: `<b class="v orange">15 s</b>`,
    expanded: { title: "Coffee timer", sub: "Brewing · pour over", big: "0:15" },
  },
  {
    id: "flight",
    icon: "flight",
    label: "Flight",
    trail: `<b class="v blue">47m</b>`,
    expanded: { title: "KE 023 → LAX", sub: "Boarding at gate 12", big: "47m" },
  },
  {
    id: "weather",
    icon: "weather",
    label: "Rain",
    trail: `<b class="v">7.3</b><span class="down">↓ 2.3</span>`,
    expanded: { title: "Light rain", sub: "Feels like 5°", big: "7.3°" },
  },
  {
    id: "score",
    icon: "score",
    label: "Score",
    trail: `<b class="v orange">GC 94</b><b class="v blue">85 MT</b>`,
    expanded: { title: "4th quarter · 2:11", sub: "Gamecocks vs. Tigers", big: "94 – 85" },
  },
  {
    id: "voice",
    icon: "voice",
    label: "Recording",
    trail: `${waveBars("voice-bars", 6)}<b class="v blue">15m</b>`,
    expanded: { title: "Voice memo", sub: "Recording…", big: "15:02" },
  },
  {
    id: "heart",
    icon: "heart",
    label: "Heart rate",
    trail: `<b class="v">87</b>${ekg}`,
    expanded: { title: "Heart rate", sub: "Resting · 2 min ago", big: "87 bpm" },
  },
  {
    id: "delivery",
    icon: "delivery",
    label: "Delivery",
    trail: `<b class="v purple">22m</b>`,
    expanded: { title: "Your order is on the way", sub: "Courier 1.2 km away", big: "22m" },
  },
  {
    id: "task",
    icon: "task",
    label: "Focus",
    trail: `<b class="v blue">58m</b>${waveBars("task-bars", 4)}`,
    expanded: { title: "Deep work", sub: "Focus session", big: "58:10" },
  },
  {
    id: "cycling",
    icon: "cycling",
    label: "Cycling",
    trail: `<b class="v yellow">1.8 MI</b>`,
    expanded: { title: "Evening ride", sub: "Avg 14.2 mph", big: "1.8 MI" },
  },
  {
    id: "racing",
    icon: "racing",
    label: "Race",
    trail: `<b class="v red">Lap 5</b>`,
    expanded: { title: "Grand Prix", sub: "P3 · +2.4 s", big: "Lap 5" },
  },
  {
    id: "transit",
    icon: "transit",
    label: "Transit",
    trail: `<b class="v green">3m</b>`,
    expanded: { title: "Line 2 · arriving", sub: "Platform 1", big: "3m" },
  },
  {
    id: "focus",
    icon: "focus",
    label: "Sleep",
    trail: `<b class="v">15m</b>`,
    expanded: { title: "Wind down", sub: "Sleep focus", big: "15m" },
  },
];

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export class LiveActivityPill {
  /**
   * @param {HTMLElement} root element that will contain the pill
   * @param {object} opts { autoCycle: seconds | 0, expandedOnHover: bool }
   */
  constructor(root, { autoCycle = 3.2, expandedOnHover = true } = {}) {
    this.root = root;
    this.autoCycle = autoCycle;
    this.index = 0;
    this.pending = null;
    this.phase = "idle"; // idle → collapsing → dot → expanding
    this.phaseT = 0;
    this.cycleT = 0;
    this.expanded = false;
    this.reduced = watchReducedMotion((v) => (this.reduced = v));

    root.classList.add("la-root");
    root.innerHTML = `
      <button class="la-pill" type="button" aria-live="polite" aria-label="Live activity. Click to show the next one.">
        <span class="la-content"></span>
        <span class="la-expanded" aria-hidden="true"></span>
      </button>`;
    this.pill = root.querySelector(".la-pill");
    this.content = root.querySelector(".la-content");
    this.expandedEl = root.querySelector(".la-expanded");

    this.w = new Spring(120, SPRING.island);
    this.h = new Spring(44, SPRING.island);
    this.contentAlpha = new Spring(1, { stiffness: 500, damping: 40 });

    this.renderVariant(VARIANTS[0]);
    this.measure();
    this.w.snap(this.size.w);
    this.h.snap(this.size.h);

    this.pill.addEventListener("click", () => this.next());
    if (expandedOnHover) {
      this.pill.addEventListener("pointerenter", () => this.setExpanded(true));
      this.pill.addEventListener("pointerleave", () => this.setExpanded(false));
    }
    this.pill.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") this.next();
      if (e.key === "ArrowLeft") this.prev();
    });

    this.stop = loop((dt) => this.tick(dt));
  }

  /* ---------- public API ---------- */
  next() {
    this.goTo((this.index + 1) % VARIANTS.length);
  }
  prev() {
    this.goTo((this.index - 1 + VARIANTS.length) % VARIANTS.length);
  }
  goTo(i) {
    if (i === this.index && this.phase === "idle") return;
    this.pending = i;
    this.cycleT = 0;
    if (this.phase === "idle") this.startCollapse();
  }
  setExpanded(on) {
    if (this.expanded === on) return;
    this.expanded = on;
    this.pill.classList.toggle("is-expanded", on);
    if (this.phase === "idle") {
      this.measure();
      this.w.target = this.size.w;
      this.h.target = this.size.h;
    }
  }

  /* ---------- internals ---------- */
  startCollapse() {
    this.phase = "collapsing";
    this.phaseT = 0;
    this.contentAlpha.target = 0;
    this.w.target = 14;
    this.h.target = 14;
  }

  renderVariant(v) {
    this.content.innerHTML = `
      <span class="la-icon la-icon--${v.icon}">${ICONS[v.icon]}</span>
      <span class="la-trail">${v.trail}</span>`;
    this.expandedEl.innerHTML = `
      <span class="la-icon la-icon--${v.icon}">${ICONS[v.icon]}</span>
      <span class="la-meta"><b>${v.expanded.title}</b><small>${v.expanded.sub}</small></span>
      <span class="la-big">${v.expanded.big}</span>`;
    this.pill.dataset.variant = v.id;
  }

  /** Measure the natural size of the visible content. */
  measure() {
    const pill = this.pill;
    const prevW = pill.style.width;
    const prevH = pill.style.height;
    pill.style.width = "auto";
    pill.style.height = "auto";
    const target = this.expanded ? this.expandedEl : this.content;
    const cs = getComputedStyle(pill);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const r = target.getBoundingClientRect();
    this.size = {
      w: Math.ceil(r.width + padX),
      h: Math.ceil((this.expanded ? Math.max(r.height, 64) : r.height) + padY),
    };
    pill.style.width = prevW;
    pill.style.height = prevH;
  }

  tick(dt) {
    // auto-cycle
    if (this.autoCycle && !this.expanded) {
      this.cycleT += dt;
      if (this.cycleT > this.autoCycle && this.phase === "idle") this.next();
    }

    this.phaseT += dt;
    switch (this.phase) {
      case "collapsing": {
        const nearDot = Math.abs(this.w.value - 14) < 3 && Math.abs(this.h.value - 14) < 3;
        if (nearDot || this.phaseT > 0.6 || this.reduced) {
          this.phase = "dot";
          this.phaseT = 0;
        }
        break;
      }
      case "dot": {
        if (this.phaseT > 0.09 || this.reduced) {
          if (this.pending != null) {
            this.index = this.pending;
            this.pending = null;
            this.renderVariant(VARIANTS[this.index]);
            this.onChange?.(VARIANTS[this.index], this.index);
          }
          this.measure();
          this.w.target = this.size.w;
          this.h.target = this.size.h;
          if (this.reduced) {
            this.w.snap(this.size.w);
            this.h.snap(this.size.h);
          }
          this.phase = "expanding";
          this.phaseT = 0;
        }
        break;
      }
      case "expanding": {
        if (this.phaseT > 0.08) this.contentAlpha.target = 1;
        const settled =
          Math.abs(this.w.value - this.w.target) < 0.5 &&
          Math.abs(this.h.value - this.h.target) < 0.5 &&
          Math.abs(this.w.velocity) < 4;
        if (settled || this.phaseT > 1.2) {
          this.phase = "idle";
          if (this.pending != null) this.startCollapse();
        }
        break;
      }
      default:
        break;
    }

    this.w.step(dt);
    this.h.step(dt);
    this.contentAlpha.step(dt);

    this.pill.style.width = `${Math.max(12, this.w.value).toFixed(2)}px`;
    this.pill.style.height = `${Math.max(12, this.h.value).toFixed(2)}px`;
    const a = clamp(this.contentAlpha.value, 0, 1);
    const s = 0.85 + 0.15 * a;
    for (const el of [this.content, this.expandedEl]) {
      el.style.opacity = a.toFixed(3);
      el.style.transform = `scale(${s.toFixed(3)})`;
    }
  }
}

/* Gallery preview mode */
if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");
