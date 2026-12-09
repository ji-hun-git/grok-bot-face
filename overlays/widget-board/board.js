/**
 * Flat dark widget board — spring-driven micro-interactions on flat cards.
 * No glass, blur or drop shadows; the motion carries the design.
 */
import { Spring, SPRING, Ticker, loop, rand, clamp, smoothstep } from "../../shared/motion.js";

const updaters = [];
loop((dt, t) => updaters.forEach((u) => u(dt, t)));

/* Auto-loop helper: call fn every `ms`, and immediately on click of `trigger`. */
function autoLoop(fn, ms, trigger) {
  setInterval(fn, ms);
  trigger?.addEventListener("click", fn);
}

/* ------------------------------------------------------------------ */
/* 1. Assistant chevron morph: "<" → flat "^"                          */
/* ------------------------------------------------------------------ */
{
  const path = document.getElementById("chev");
  const text = document.getElementById("chev-text");
  const sub = document.getElementById("chev-sub");
  // Both paths share the same command structure so we can interpolate points.
  const A = [16, 4, 8, 12, 16, 20]; // "<"
  const B = [4, 15, 12, 7, 20, 15]; // "^"
  const m = new Spring(0, { stiffness: 320, damping: 16 });
  let state = 0;
  autoLoop(() => {
    state = 1 - state;
    m.target = state;
    text.textContent = state ? "Ready to start" : "Leave by 8:20 for your 9:00 meeting";
    sub.textContent = state ? "All set · tap to go" : "Assistant";
  }, 2600, document.getElementById("chev-card"));
  const squash = new Spring(1, SPRING.bouncy);
  updaters.push((dt) => {
    m.step(dt);
    const p = A.map((a, i) => a + (B[i] - a) * m.value);
    path.setAttribute("d", `M${p[0].toFixed(2)} ${p[1].toFixed(2)} L${p[2].toFixed(2)} ${p[3].toFixed(2)} L${p[4].toFixed(2)} ${p[5].toFixed(2)}`);
    // squash/stretch based on morph speed
    const v = Math.abs(m.velocity);
    const s = 1 + Math.min(v * 0.04, 0.18);
    path.parentElement.style.transform = `scale(${s.toFixed(3)}, ${(1 / s).toFixed(3)})`;
  });
}

/* ------------------------------------------------------------------ */
/* 2. Timer: Start pill → red stop square                               */
/* ------------------------------------------------------------------ */
{
  const btn = document.getElementById("startstop");
  const label = btn.querySelector("span");
  const w = new Spring(132, SPRING.snappy);
  const r = new Spring(999, SPRING.snappy);
  const col = new Spring(0, { stiffness: 260, damping: 30 }); // 0 orange → 1 red
  let running = false;
  const toggle = () => {
    running = !running;
    w.target = running ? 56 : 132;
    r.target = running ? 16 : 999;
    col.target = running ? 1 : 0;
    label.style.opacity = running ? "0" : "1";
    btn.classList.toggle("running", running);
  };
  btn.addEventListener("click", toggle);
  setInterval(toggle, 3000);
  updaters.push((dt) => {
    w.step(dt);
    r.step(dt);
    col.step(dt);
    btn.style.width = `${w.value.toFixed(2)}px`;
    btn.style.borderRadius = `${Math.min(r.value, 999).toFixed(1)}px`;
    const c = col.value;
    const mix = (a, b) => Math.round(a + (b - a) * c);
    btn.style.background = `rgb(${mix(255, 255)}, ${mix(90, 59)}, ${mix(31, 48)})`;
  });
}

/* ------------------------------------------------------------------ */
/* 3. Inbox swipe-to-archive                                            */
/* ------------------------------------------------------------------ */
{
  const card = document.getElementById("swipe-card");
  const area = document.getElementById("swipe-area");
  const x = new Spring(0, { stiffness: 300, damping: 24 });
  let dragging = false;
  let startX = 0;
  let startVal = 0;
  card.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX;
    startVal = x.value;
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    x.snap(clamp(startVal + e.clientX - startX, -140, 20));
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    if (x.value < -90) {
      // archived → fly out then come back as a new message
      x.target = -320;
      setTimeout(() => {
        x.snap(320);
        x.target = 0;
      }, 450);
    } else {
      x.target = 0;
    }
  };
  card.addEventListener("pointerup", release);
  card.addEventListener("pointercancel", release);
  // demo loop
  setInterval(() => {
    if (dragging) return;
    x.target = -110;
    setTimeout(() => (x.target = 0), 1100);
  }, 4200);
  updaters.push((dt) => {
    if (!dragging) x.step(dt);
    card.style.transform = `translateX(${x.value.toFixed(2)}px)`;
    area.style.setProperty("--reveal", clamp(-x.value / 110, 0, 1).toFixed(3));
  });
}

/* ------------------------------------------------------------------ */
/* 4. Chat bubble stack                                                 */
/* ------------------------------------------------------------------ */
{
  const stack = document.getElementById("bubbles");
  const bubbles = [...stack.children];
  const show = (n) => bubbles.forEach((b, i) => b.classList.toggle("in", i < n));
  let n = 0;
  show(0);
  setInterval(() => {
    n = n >= bubbles.length ? 0 : n + 1;
    show(n);
  }, 1100);
  stack.parentElement.addEventListener("click", () => {
    n = n >= bubbles.length ? 0 : n + 1;
    show(n);
  });
}

/* ------------------------------------------------------------------ */
/* 5. Compass                                                           */
/* ------------------------------------------------------------------ */
{
  const needle = document.getElementById("compass-needle");
  const heading = document.getElementById("heading");
  const s = new Spring(0, { stiffness: 90, damping: 8 });
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  autoLoop(() => {
    s.target += rand(-140, 140);
  }, 2400, document.getElementById("compass-card"));
  updaters.push((dt) => {
    s.step(dt);
    needle.style.transform = `rotate(${s.value.toFixed(2)}deg)`;
    const deg = ((s.value % 360) + 360) % 360;
    heading.textContent = `${Math.round(deg)}° ${dirs[Math.round(deg / 45) % 8]}`;
  });
}

/* ------------------------------------------------------------------ */
/* 6. Habit dots                                                        */
/* ------------------------------------------------------------------ */
{
  const dots = [...document.querySelectorAll("#habits .dot")];
  let n = 0;
  setInterval(() => {
    n = n > dots.length ? 0 : n + 1;
    dots.forEach((d, i) => d.classList.toggle("on", i < n));
  }, 650);
}

/* ------------------------------------------------------------------ */
/* 7. Checklist                                                         */
/* ------------------------------------------------------------------ */
{
  const items = [...document.querySelectorAll("#todo li")];
  const bar = document.getElementById("todo-bar");
  const count = document.getElementById("todo-count");
  const update = () => {
    const done = items.filter((i) => i.classList.contains("done")).length;
    bar.style.width = `${(done / items.length) * 100}%`;
    count.textContent = `${done}/${items.length}`;
  };
  items.forEach((li) => li.addEventListener("click", () => (li.classList.toggle("done"), update())));
  let i = 0;
  setInterval(() => {
    if (items.every((li) => li.classList.contains("done"))) items.forEach((li) => li.classList.remove("done"));
    else items.find((li) => !li.classList.contains("done")).classList.add("done");
    update();
  }, 1500);
  update();
}

/* ------------------------------------------------------------------ */
/* 8. Counters with bars (altitude, heart)                              */
/* ------------------------------------------------------------------ */
{
  const alt = new Ticker(document.getElementById("alt"), 2817, { preset: "gentle" });
  const hr = new Ticker(document.getElementById("hr"), 72, { preset: "gentle" });
  setInterval(() => alt.set(rand(2810, 2830)), 1800);
  setInterval(() => hr.set(rand(64, 110)), 1500);
  updaters.push((dt) => {
    alt.step(dt);
    hr.step(dt);
  });
  document.querySelectorAll("[data-vbars]").forEach((wrap) => {
    const bars = [...wrap.children];
    setInterval(() => {
      bars.forEach((b) => (b.style.transform = `scaleY(${rand(0.25, 1).toFixed(2)})`));
    }, 1200);
  });
}

/* ------------------------------------------------------------------ */
/* 9. Teleprompter                                                      */
/* ------------------------------------------------------------------ */
{
  const box = document.getElementById("prompter");
  const lines = [...box.children];
  let active = 0;
  const place = () => {
    const el = lines[active];
    const offset = el.offsetTop + el.offsetHeight / 2 - box.clientHeight / 2;
    box.style.setProperty("--scroll", `${(-offset).toFixed(1)}px`);
    lines.forEach((l, i) => l.classList.toggle("active", i === active));
  };
  setInterval(() => {
    active = (active + 1) % lines.length;
    place();
  }, 1800);
  requestAnimationFrame(place);
}

/* ------------------------------------------------------------------ */
/* 10. Live captions                                                    */
/* ------------------------------------------------------------------ */
{
  const out = document.getElementById("captions");
  const sentences = [
    "Welcome back, let's pick up where we left off.",
    "The spring solver keeps every transition feeling physical.",
    "Tap any card to trigger its animation.",
  ];
  let si = 0;
  let wi = 0;
  setInterval(() => {
    const words = sentences[si].split(" ");
    if (wi === 0) out.innerHTML = "";
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = words[wi] + " ";
    out.appendChild(span);
    requestAnimationFrame(() => span.classList.add("in"));
    wi++;
    if (wi >= words.length) {
      wi = 0;
      si = (si + 1) % sentences.length;
    }
  }, 420);
}

/* Gallery preview mode */
if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");
