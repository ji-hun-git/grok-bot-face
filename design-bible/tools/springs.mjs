#!/usr/bin/env node
/**
 * design-bible/tools/springs.mjs — prints the step-response of every spring used in the repo,
 * simulated with the REAL solver in shared/motion.js (120 Hz sub-stepping, dt = 1/240 here).
 *   node design-bible/tools/springs.mjs        # Markdown table
 * Columns: ζ = damping ratio c/(2√(k·m)), f = natural frequency √(k/m)/2π, overshoot, time to 90 %, time to settle (|x-1|<2 % and |v|<0.02).
 */
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const { Spring, SPRING } = await import(pathToFileURL(path.join(root, "shared", "motion.js")).href);

export const SPRINGS = [
  ["SPRING.snappy", SPRING.snappy, "tab-switchers 세그먼트, liquid-glass 라벨 폭, drawer 하이라이트, board Start→Stop 폭"],
  ["SPRING.bouncy", SPRING.bouncy, "버튼 눌림 squash (glass·recorder·board), drawer 트리 행, widgets 카드"],
  ["SPRING.gentle", SPRING.gentle, "기본값: 위치/높이/Ticker/좌표 보간, face gaze·lean·rot"],
  ["SPRING.island", SPRING.island, "Live Activity pill 폭/높이 (dot-collapse 모프)"],
  ["face.squash (sqX, sqY)", { stiffness: 260, damping: 12 }, "face/face.js 클릭 bounce"],
  ["face.jiggle", { stiffness: 180, damping: 9 }, "face/face.js 빠른 커서 → 어지러움"],
  ["face.eyeOpen (blink)", { stiffness: 520, damping: 30 }, "face/face.js 눈 깜빡임"],
  ["face.sleepy", { stiffness: 60, damping: 14 }, "face/face.js 졸림 블렌드"],
  ["la.contentAlpha", { stiffness: 500, damping: 40 }, "pill 내용 페이드 (opacity)"],
  ["drawer.width", { stiffness: 260, damping: 26 }, "side-drawer 열림/닫힘"],
  ["glass.lead / trail", { stiffness: 300, damping: 22 }, "liquid-glass droplet 앞쪽 (trail 140/15)"],
  ["glass.wobble", { stiffness: 260, damping: 9 }, "liquid-glass 출렁임"],
  ["tabs.spotlight", { stiffness: 220, damping: 20 }, "tab-switchers 스포트라이트"],
  ["tabs.rot (tilt)", { stiffness: 180, damping: 12 }, "tab-switchers 기울기 카드"],
  ["tabs.radial lead", { stiffness: 380, damping: 26 }, "radial HUD (trail 170/18)"],
  ["board.chevron", { stiffness: 320, damping: 16 }, "widget-board 쉐브론"],
  ["board.swipe", { stiffness: 300, damping: 24 }, "widget-board 스와이프 복귀"],
  ["board.compass", { stiffness: 90, damping: 8 }, "widget-board 나침반"],
  ["widgets.dial", { stiffness: 120, damping: 10 }, "widgets 다이얼"],
];

function sim(c) {
  const s = new Spring(0, c); s.target = 1;
  const dt = 1 / 240; let t = 0, peak = 0, t90 = null, settle = 0;
  for (let i = 0; i < 240 * 8; i++) {
    s.step(dt); t += dt; peak = Math.max(peak, s.value);
    if (t90 === null && s.value >= 0.9) t90 = t;
    if (Math.abs(s.value - 1) > 0.02 || Math.abs(s.velocity) > 0.02) settle = t;
  }
  return { zeta: c.damping / (2 * Math.sqrt(c.stiffness)), f: Math.sqrt(c.stiffness) / (2 * Math.PI), over: Math.max(0, (peak - 1) * 100), t90: t90 * 1000, settle: settle * 1000 };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log("| Spring | k | c | ζ | f (Hz) | 오버슈트 | 90% 도달 | 정착(±2%) | 쓰이는 곳 |\n|---|---:|---:|---:|---:|---:|---:|---:|---|");
  for (const [n, c, use] of SPRINGS) {
    const r = sim(c);
    console.log(`| \`${n}\` | ${c.stiffness} | ${c.damping} | ${r.zeta.toFixed(2)} | ${r.f.toFixed(2)} | ${r.over.toFixed(1)}% | ${r.t90.toFixed(0)} ms | ${r.settle.toFixed(0)} ms | ${use} |`);
  }
}
