/**
 * Live widgets grid — cards whose data ticks, draws and pulses in real time.
 * Numbers use the shared spring-driven Ticker (tabular figures).
 */
import { Ticker, Spring, SPRING, loop, rand, clamp } from "../../shared/motion.js";

const updaters = [];
loop((dt, t) => updaters.forEach((u) => u(dt, t)));

const fmtInt = (v) => Math.round(v).toLocaleString("en-US");

/* ---------- Generic ticking number ---------- */
document.querySelectorAll("[data-tick]").forEach((el) => {
  const min = +el.dataset.min;
  const max = +el.dataset.max;
  const every = +(el.dataset.every || 2.5) * 1000;
  const decimals = +(el.dataset.decimals || 0);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const ticker = new Ticker(el, +el.dataset.tick, {
    preset: "gentle",
    format: (v) =>
      prefix +
      (decimals ? v.toFixed(decimals) : fmtInt(v)) +
      suffix,
  });
  setInterval(() => ticker.set(rand(min, max)), every + rand(-400, 400));
  updaters.push((dt) => ticker.step(dt));
});

/* ---------- Sparkline (Bitcoin) ---------- */
document.querySelectorAll("[data-spark]").forEach((svg) => {
  const line = svg.querySelector(".spark-line");
  const area = svg.querySelector(".spark-area");
  const N = 28;
  const data = Array.from({ length: N }, (_, i) => 0.5 + 0.25 * Math.sin(i / 3) + rand(-0.08, 0.08));
  const W = 200, H = 60;
  const draw = () => {
    const pts = data.map((v, i) => [(i / (N - 1)) * W, H - 6 - clamp(v, 0, 1) * (H - 12)]);
    const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
    line.setAttribute("d", d);
    area.setAttribute("d", `${d} L${W} ${H} L0 ${H} Z`);
  };
  draw();
  setInterval(() => {
    data.shift();
    const last = data[data.length - 1];
    data.push(clamp(last + rand(-0.12, 0.13), 0.05, 0.95));
    draw();
  }, 700);
});

/* ---------- Rings (deep sleep, task progress) ---------- */
document.querySelectorAll("[data-ring]").forEach((c) => {
  const r = +c.getAttribute("r");
  const C = 2 * Math.PI * r;
  c.style.strokeDasharray = C;
  const s = new Spring(0, SPRING.gentle);
  const set = (p) => (s.target = p);
  set(+c.dataset.ring);
  if (c.dataset.loop) {
    setInterval(() => set(rand(0.2, 0.95)), +c.dataset.loop * 1000);
  }
  updaters.push((dt) => {
    s.step(dt);
    c.style.strokeDashoffset = (C * (1 - clamp(s.value, 0, 1))).toFixed(2);
  });
});

/* ---------- EKG ---------- */
document.querySelectorAll("[data-ekg]").forEach((path) => {
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${(len * 0.35).toFixed(1)} ${(len * 1.2).toFixed(1)}`;
  let off = 0;
  updaters.push((dt) => {
    off += dt * len * 0.45;
    path.style.strokeDashoffset = (-(off % (len * 1.55))).toFixed(2);
  });
});

/* ---------- Timers ---------- */
document.querySelectorAll("[data-timer]").forEach((el) => {
  let secs = +el.dataset.timer;
  const dir = el.dataset.dir === "up" ? 1 : -1;
  const render = () => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    el.textContent = `${m}:${String(s).padStart(2, "0")}`;
  };
  render();
  setInterval(() => {
    secs = Math.max(0, secs + dir);
    if (secs === 0 && dir < 0) secs = +el.dataset.timer; // restart demo loop
    render();
  }, 1000);
});

/* ---------- Bars (steps) ---------- */
document.querySelectorAll("[data-bars]").forEach((wrap) => {
  const bars = [...wrap.children];
  const springs = bars.map((b) => {
    const s = new Spring(0, SPRING.bouncy);
    s.target = +b.dataset.h;
    return s;
  });
  setInterval(() => {
    const i = Math.floor(rand(0, bars.length));
    springs[i].target = rand(0.2, 1);
  }, 900);
  updaters.push((dt) => {
    springs.forEach((s, i) => {
      s.step(dt);
      bars[i].style.transform = `scaleY(${clamp(s.value, 0.05, 1.15).toFixed(3)})`;
    });
  });
});

/* ---------- Music progress ---------- */
document.querySelectorAll("[data-music]").forEach((wrap) => {
  const fill = wrap.querySelector(".m-fill");
  const time = wrap.querySelector(".m-time");
  const total = 214;
  let t = 72;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  updaters.push((dt) => {
    t = (t + dt) % total;
    fill.style.width = `${((t / total) * 100).toFixed(2)}%`;
    time.textContent = `${fmt(t)} / ${fmt(total)}`;
  });
});

/* ---------- Radial dial (elevation) ---------- */
document.querySelectorAll("[data-dial]").forEach((g) => {
  const needle = g.querySelector(".dial-needle");
  const s = new Spring(+g.dataset.dial, { stiffness: 120, damping: 10 });
  setInterval(() => (s.target = rand(-120, 120)), 2200);
  updaters.push((dt) => {
    s.step(dt);
    needle.style.transform = `rotate(${s.value.toFixed(2)}deg)`;
  });
});

/* ---------- Sunset arc ---------- */
document.querySelectorAll("[data-sun]").forEach((svg) => {
  const sun = svg.querySelector(".sun");
  const prog = svg.querySelector(".sun-prog");
  const len = prog.getTotalLength();
  prog.style.strokeDasharray = len;
  let p = 0.35;
  updaters.push((dt) => {
    p = (p + dt * 0.03) % 1;
    const pt = prog.getPointAtLength(len * p);
    sun.setAttribute("cx", pt.x);
    sun.setAttribute("cy", pt.y);
    prog.style.strokeDashoffset = (len * (1 - p)).toFixed(2);
  });
});

/* ---------- Checklist ---------- */
document.querySelectorAll("[data-checklist]").forEach((list) => {
  const items = [...list.querySelectorAll("li")];
  const count = document.querySelector(list.dataset.count);
  const bar = document.querySelector(list.dataset.bar);
  const update = () => {
    const done = items.filter((li) => li.classList.contains("done")).length;
    if (count) count.textContent = `${done}/${items.length}`;
    if (bar) bar.style.width = `${(done / items.length) * 100}%`;
  };
  items.forEach((li) =>
    li.addEventListener("click", () => {
      li.classList.toggle("done");
      update();
    })
  );
  update();
});

/* Gallery preview mode */
if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");
