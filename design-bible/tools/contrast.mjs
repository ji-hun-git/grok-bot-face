#!/usr/bin/env node
/**
 * design-bible/tools/contrast.mjs — WCAG 2.x contrast checker driven by tokens.json.
 *   node design-bible/tools/contrast.mjs            # prints a Markdown table, exit 1 on any FAIL
 *   node design-bible/tools/contrast.mjs --md       # table only (used to paste into 01-foundations.md)
 * Semi-transparent text tokens are composited over the surface they sit on, then compared
 * (WCAG 1.4.3 text ≥4.5:1, large text ≥3:1; 1.4.11 UI/graphics ≥3:1).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(fs.readFileSync(path.join(here, "..", "tokens", "tokens.json"), "utf8"));

const rgbOf = (c) => c.components.map((v) => v * 255);
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const over = (c, bg) => { const a = c.alpha ?? 1; return rgbOf(c).map((v, i) => v * a + bg[i] * (1 - a)); };
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const need = { text: 4.5, large: 3, ui: 3 };

const D = T.color.dark, Li = T.color.light, B = T.color.brand, S = T.color.state, F = T.color.focus, P = T.color.pill;
const val = (t) => t.$value;
const rows = [];
function add(group, label, fg, bg, kind = "text", note = "") {
  const bgRgb = rgbOf(bg);
  const fgRgb = over(fg, bgRgb);
  const r = ratio(fgRgb, bgRgb);
  rows.push({ group, label, fg: hex(fgRgb), bg: hex(bgRgb), r, kind, ok: r >= need[kind], note });
}

// Dark surfaces
for (const s of ["bg", "card", "card-2"]) {
  for (const t of ["text", "text-2", "text-3"]) add("다크 텍스트", `${t} on ${s}`, val(D[t]), val(D[s]));
}
for (const k of ["accent", "green", "blue", "yellow", "red", "purple", "pink"]) add("다크 강조색(텍스트)", `${k} on card`, val(D[k]), val(D.card));
for (const k of ["accent", "green", "blue", "yellow", "red", "purple", "pink"]) add("필 위(#000) 강조색", `${k} on pill`, val(D[k]), val(P.bg));
// Light surfaces
for (const s of ["bg", "card", "card-2"]) {
  for (const t of ["text", "text-2", "text-3"]) add("라이트 텍스트", `${t} on ${s}`, val(Li[t]), val(Li[s]));
}
for (const k of ["accent", "green", "blue", "yellow", "red", "purple", "pink"]) add("라이트 강조색(텍스트) — 실패 예상", `${k} on white card`, val(Li[k]), val(Li.card), "text", "라이트에서는 텍스트로 쓰지 말 것 (아이콘/큰 도형만)");
// Brand
add("브랜드 #2A92FE", "white eyes on brand blue (graphic)", val(B.eye), val(B.blue), "ui");
add("브랜드 #2A92FE", "white TEXT on brand blue", val(B.eye), val(B.blue), "text", "텍스트 금지");
add("브랜드 #2A92FE", "on-brand (#070708) text on brand blue", val(B["on-brand"]), val(B.blue), "text");
add("브랜드 #2A92FE", "brand blue blob on dark bg (graphic)", val(B.blue), val(D.bg), "ui");
add("브랜드 #2A92FE", "brand blue as text on dark bg", val(B.blue), val(D.bg), "text");
add("브랜드 #2A92FE", "brand blue blob on white (graphic)", val(B.blue), { components: [1, 1, 1] }, "ui");
add("브랜드 #2A92FE", "brand blue blob on light bg #f3f3f5 (graphic)", val(B.blue), val(Li.bg), "ui", "3:1 미달 → 라이트 배경 위에서는 윤곽/그림자 필요");
add("브랜드 #2A92FE", "brand blue as text on white", val(B.blue), { components: [1, 1, 1] }, "text", "텍스트 금지");
add("브랜드 #2A92FE", "text-on-light #1A66C8 on white", val(B["text-on-light"]), { components: [1, 1, 1] }, "text");
// Focus
add("포커스 링", "focus ring #5EB0FF on pill #000", val(F.ring), val(P.bg), "ui");
add("포커스 링", "focus ring #5EB0FF on dark bg", val(F.ring), val(D.bg), "ui");
add("포커스 링", "inner ring #000 on light bg", val(F["ring-inner"]), val(Li.bg), "ui");
// AI states on dark stage
for (const k of Object.keys(S)) if (!k.startsWith("$")) add("AI 상태색 (다크 배경 위)", `state.${k} on bg`, val(S[k]), val(D.bg), "ui");
for (const k of Object.keys(S)) if (!k.startsWith("$")) add("AI 상태색 (필 #000 위)", `state.${k} on pill`, val(S[k]), val(P.bg), "ui");

if (process.argv.includes("--json")) { console.log(JSON.stringify(rows, null, 1)); process.exit(0); }

let md = "| 그룹 | 조합 | 전경 → 배경 | 대비 | 기준 | 결과 |\n|---|---|---|---:|---|---|\n";
for (const r of rows) {
  const std = r.kind === "text" ? "텍스트 4.5" : r.kind === "large" ? "큰 글자 3" : "UI/그래픽 3";
  md += `| ${r.group} | ${r.label}${r.note ? ` — ${r.note}` : ""} | \`${r.fg}\` → \`${r.bg}\` | **${r.r.toFixed(2)}** | ${std} | ${r.ok ? "✅ 통과" : "❌ 실패"} |\n`;
}
console.log(md);
const fails = rows.filter((r) => !r.ok && !r.note); // rows with a note are documented, expected failures
if (!process.argv.includes("--md")) {
  console.error(`\n${rows.length} pairs, ${fails.length} unexpected fail (documented failures carry a note and are not counted).`);
  process.exit(fails.length ? 1 : 0);
}
