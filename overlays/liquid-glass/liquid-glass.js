/**
 * Liquid glass controls.
 *
 * Glass = backdrop blur + SVG displacement-map refraction (feTurbulence →
 * feDisplacementMap) applied through `backdrop-filter: url(#…)`, plus a
 * specular rim drawn with layered inset shadows. Falls back to plain blur in
 * browsers that don't support SVG filters inside backdrop-filter.
 *
 * Interactions are all spring-driven (shared solver).
 */
import { Spring, SPRING, loop, watchReducedMotion } from "../../shared/motion.js";

let reduced = watchReducedMotion((v) => (reduced = v));
const tick = [];
loop((dt, t) => tick.forEach((f) => f(dt, t)));

/* ------------------------------------------------------------------ */
/* Squash on hover / press for glass buttons                           */
/* ------------------------------------------------------------------ */
document.querySelectorAll("[data-squash]").forEach((btn) => {
  const sx = new Spring(1, SPRING.bouncy);
  const sy = new Spring(1, SPRING.bouncy);
  let hover = false;
  let press = false;
  const apply = () => {
    if (press) {
      sx.target = 1.08;
      sy.target = 0.9; // squash: wider, shorter
    } else if (hover) {
      sx.target = 1.05;
      sy.target = 1.05;
    } else {
      sx.target = 1;
      sy.target = 1;
    }
  };
  btn.addEventListener("pointerenter", () => ((hover = true), apply()));
  btn.addEventListener("pointerleave", () => ((hover = false), (press = false), apply()));
  btn.addEventListener("pointerdown", () => ((press = true), apply()));
  btn.addEventListener("pointerup", () => ((press = false), apply()));
  tick.push((dt) => {
    sx.step(dt);
    sy.step(dt);
    if (!reduced) btn.style.setProperty("--sx", sx.value.toFixed(4)), btn.style.setProperty("--sy", sy.value.toFixed(4));
  });
});

/* ------------------------------------------------------------------ */
/* Deploy button: label → circle spinner → "Deployed ✓"                */
/* ------------------------------------------------------------------ */
document.querySelectorAll("[data-deploy]").forEach((btn) => {
  const w = new Spring(0, SPRING.snappy);
  const radius = new Spring(999, SPRING.snappy);
  let state = "idle"; // idle | loading | done
  let timer = 0;
  const label = btn.querySelector(".deploy-label");
  const spinner = btn.querySelector(".deploy-spinner");
  const done = btn.querySelector(".deploy-done");
  const fullW = () => {
    // natural width: measure with width auto
    const prev = btn.style.width;
    btn.style.width = "auto";
    const nat = btn.getBoundingClientRect().width;
    btn.style.width = prev;
    return nat;
  };
  let idleW = 0;
  let doneW = 0;
  requestAnimationFrame(() => {
    idleW = fullW();
    w.snap(idleW);
  });

  const setState = (s) => {
    state = s;
    btn.dataset.state = s;
    if (s === "loading") {
      w.target = btn.getBoundingClientRect().height; // circle
    } else if (s === "done") {
      // measure done label width
      done.style.position = "static";
      done.style.opacity = "0";
      const prev = btn.style.width;
      btn.style.width = "auto";
      const lw = done.getBoundingClientRect().width;
      btn.style.width = prev;
      done.style.position = "";
      done.style.opacity = "";
      doneW = lw + 48;
      w.target = doneW;
    } else {
      w.target = idleW;
    }
  };

  btn.addEventListener("click", () => {
    if (state !== "idle") return;
    setState("loading");
    clearTimeout(timer);
    timer = setTimeout(() => {
      setState("done");
      timer = setTimeout(() => setState("idle"), 2200);
    }, 1600);
  });

  tick.push((dt) => {
    w.step(dt);
    btn.style.width = `${w.value.toFixed(2)}px`;
  });
});

/* ------------------------------------------------------------------ */
/* Droplet glass tab indicator                                         */
/* ------------------------------------------------------------------ */
document.querySelectorAll("[data-droplet-tabs]").forEach((root) => {
  const tabs = [...root.querySelectorAll("button")];
  const ind = root.querySelector(".drop-ind");
  const lead = new Spring(0, { stiffness: 300, damping: 22 });
  const trail = new Spring(0, { stiffness: 140, damping: 15 });
  const wobble = new Spring(0, { stiffness: 260, damping: 9 });
  let active = 0;
  const place = (i, snap) => {
    active = i;
    const l = tabs[i].offsetLeft;
    const r = l + tabs[i].offsetWidth;
    const right = (l + r) / 2 > (lead.target + trail.target) / 2;
    lead.target = right ? r : l;
    trail.target = right ? l : r;
    wobble.velocity += reduced ? 0 : 6; // kick → jelly wobble on arrival
    if (snap || reduced) {
      lead.snap(lead.target);
      trail.snap(trail.target);
    }
    tabs.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
  };
  tabs.forEach((b, i) => b.addEventListener("click", () => place(i)));
  requestAnimationFrame(() => place(0, true));
  window.addEventListener("resize", () => place(active, true));
  tick.push((dt) => {
    lead.step(dt);
    trail.step(dt);
    wobble.step(dt);
    const left = Math.min(lead.value, trail.value);
    const width = Math.abs(lead.value - trail.value);
    const stretch = 1 + wobble.value * 0.02;
    ind.style.transform = `translateX(${left.toFixed(2)}px) scale(${stretch.toFixed(3)}, ${(1 / stretch).toFixed(3)})`;
    ind.style.width = `${width.toFixed(2)}px`;
  });
});

/* ------------------------------------------------------------------ */
/* Background blobs: slow drifting gradient                            */
/* ------------------------------------------------------------------ */
const blobs = [...document.querySelectorAll(".blob")];
tick.push((dt, t) => {
  if (reduced) return;
  blobs.forEach((b, i) => {
    const a = t * (0.12 + i * 0.05) + i * 2;
    b.style.transform = `translate(${Math.cos(a) * 80}px, ${Math.sin(a * 1.3) * 60}px)`;
  });
});

/* Gallery preview mode */
if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");
