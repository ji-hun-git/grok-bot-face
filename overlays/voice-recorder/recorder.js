/**
 * Liquid glass voice recorder pill.
 *
 * - Pill outline is an SVG path sampled around a rounded rectangle; while
 *   recording, layered sine "noise" makes the edge wobble like a zero-g blob.
 * - Inner glow (pink / orange / purple) follows the audio level.
 * - Audio level comes from the microphone (getUserMedia + AnalyserNode) when
 *   the user allows it; otherwise a pleasant simulated level is used.
 * - Clicking the pill squashes it (spring) and toggles recording.
 */
import { Spring, SPRING, loop, clamp, watchReducedMotion } from "../../shared/motion.js";

let reduced = watchReducedMotion((v) => (reduced = v));

const pill = document.getElementById("rec");
const outline = document.getElementById("outline");
const outlineClip = document.getElementById("outline-clip");
const fringeR = document.getElementById("fringe-r");
const fringeB = document.getElementById("fringe-b");
const glow = document.getElementById("glow");
const timerEl = document.getElementById("timer");
const levelBars = [...document.querySelectorAll(".lvl i")];
const statusEl = document.getElementById("status");

let recording = false;
let elapsed = 0;

/* ---------------- Audio ---------------- */
let analyser = null;
let freq = null;
let audioCtx = null;
async function enableMic() {
  if (analyser) return true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const src = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.75;
    src.connect(analyser);
    freq = new Uint8Array(analyser.frequencyBinCount);
    statusEl.textContent = "Live microphone";
    return true;
  } catch {
    statusEl.textContent = "Simulated audio (mic not available)";
    return false;
  }
}

function readLevel(t) {
  if (analyser) {
    analyser.getByteFrequencyData(freq);
    let sum = 0;
    for (let i = 2; i < freq.length * 0.6; i++) sum += freq[i];
    return clamp(sum / (freq.length * 0.6) / 140, 0, 1);
  }
  // Simulated: slow swells + syllable-like bursts
  const swell = 0.5 + 0.5 * Math.sin(t * 1.7);
  const syll = Math.max(0, Math.sin(t * 6.3)) * 0.5;
  const jitter = Math.sin(t * 23.1) * 0.08;
  return clamp(0.18 + swell * 0.35 + syll * 0.4 + jitter, 0, 1);
}

/* ---------------- Blob outline ---------------- */
const W = 440;
const H = 140;
const R = H / 2;
// Sample points around a rounded-rect (pill) perimeter, with outward normals.
const samples = [];
{
  const straight = W - 2 * R;
  const per = 2 * straight + 2 * Math.PI * R;
  const N = 120;
  for (let i = 0; i < N; i++) {
    let d = (i / N) * per;
    let x, y, nx, ny;
    if (d < straight) {
      x = R + d; y = 0; nx = 0; ny = -1;
    } else if ((d -= straight) < Math.PI * R) {
      const a = -Math.PI / 2 + d / R;
      x = W - R + Math.cos(a) * R; y = R + Math.sin(a) * R; nx = Math.cos(a); ny = Math.sin(a);
    } else if ((d -= Math.PI * R) < straight) {
      x = W - R - d; y = H; nx = 0; ny = 1;
    } else {
      d -= straight;
      const a = Math.PI / 2 + d / R;
      x = R + Math.cos(a) * R; y = R + Math.sin(a) * R; nx = Math.cos(a); ny = Math.sin(a);
    }
    samples.push({ x, y, nx, ny, u: i / N });
  }
}

function blobPath(t, amp) {
  const pts = samples.map(({ x, y, nx, ny, u }) => {
    const a = u * Math.PI * 2;
    const wob =
      Math.sin(a * 3 + t * 2.1) * 0.55 +
      Math.sin(a * 5 - t * 1.3) * 0.3 +
      Math.sin(a * 7 + t * 3.7) * 0.15;
    const o = wob * amp;
    return [x + nx * o, y + ny * o];
  });
  // Smooth closed curve through midpoints (quadratic)
  let d = "";
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    if (i === 0) {
      const prev = pts[pts.length - 1];
      d += `M${((prev[0] + p[0]) / 2).toFixed(2)} ${((prev[1] + p[1]) / 2).toFixed(2)} `;
    }
    d += `Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)} `;
  }
  return d + "Z";
}

/* ---------------- Springs ---------------- */
const squash = new Spring(1, SPRING.bouncy);
const recAmt = new Spring(0, SPRING.gentle); // 0 idle → 1 recording
const level = new Spring(0, { stiffness: 300, damping: 24 });

async function toggle() {
  recording = !recording;
  pill.classList.toggle("recording", recording);
  recAmt.target = recording ? 1 : 0;
  if (recording) enableMic();
  if (!reduced) squash.velocity -= 7; // click squash inward then spring back
}
pill.addEventListener("click", (e) => {
  if (e.target.closest(".rec-btn")) return toggle();
  toggle();
});

loop((dt, t) => {
  const target = recording ? readLevel(t) : 0;
  level.target = target;
  level.step(dt);
  squash.step(dt);
  recAmt.step(dt);

  if (recording) {
    elapsed += dt;
  }
  const m = Math.floor(elapsed / 60);
  const s = Math.floor(elapsed % 60);
  const cs = Math.floor((elapsed * 100) % 100);
  timerEl.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;

  const amp = reduced ? 0 : recAmt.value * (3 + level.value * 9);
  const d = blobPath(t, amp);
  outline.setAttribute("d", d);
  outlineClip.setAttribute("d", d);
  fringeR.setAttribute("d", d);
  fringeB.setAttribute("d", d);

  const sy = squash.value;
  const sx = 1 / Math.sqrt(Math.max(sy, 0.2));
  pill.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

  glow.style.opacity = (0.25 + recAmt.value * (0.35 + level.value * 0.4)).toFixed(3);
  glow.style.transform = `translateX(${(Math.sin(t * 0.9) * 40 * recAmt.value).toFixed(1)}px) scale(${(1 + level.value * 0.25).toFixed(3)})`;

  levelBars.forEach((b, i) => {
    const v = recording ? clamp(level.value * (0.5 + 0.5 * Math.sin(t * 9 + i * 1.3)) + 0.1, 0.08, 1) : 0.12;
    b.style.transform = `scaleY(${v.toFixed(3)})`;
  });
});

/* Gallery preview mode */
if (new URLSearchParams(location.search).has("embed")) document.documentElement.classList.add("embed");
