#!/usr/bin/env node
/**
 * design-bible/tokens/generate.mjs
 *
 * Builds tokens.json (W3C Design Tokens Format Module 2025.10) and
 * bible-tokens.css from the repo's REAL values:
 *   - ../../shared/tokens.css   (colour, radius, font, shadow; dark + light)
 *   - ../../shared/motion.js    (SPRING presets)
 * plus the extra tokens defined in EXTRA below. Every token carries
 *   $extensions["com.grok-bot-face"] = { status, source }
 * status: "existing" (value read from the repo) | "hardcoded" (value found in
 * a component file but not yet a variable) | "proposed" (new in this bible).
 *
 *   node design-bible/tokens/generate.mjs        # writes tokens.json + bible-tokens.css
 *   node design-bible/tokens/generate.mjs --check # exits 1 if the files are stale
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..", "..");
const NS = "com.grok-bot-face";

/* ---------- parsing helpers ---------- */
function parseColor(str) {
  str = str.trim();
  let m = str.match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return col([(n >> 16) & 255, (n >> 8) & 255, n & 255], 1);
  }
  m = str.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (m) return col([+m[1], +m[2], +m[3]], m[4] === undefined ? 1 : +m[4]);
  return null;
}
const hex2 = (n) => Math.round(n).toString(16).padStart(2, "0");
function col(rgb, alpha) {
  const o = {
    colorSpace: "srgb",
    components: rgb.map((v) => +(v / 255).toFixed(4)),
    hex: "#" + rgb.map(hex2).join(""),
  };
  if (alpha !== 1) o.alpha = alpha;
  return o;
}
const px = (v) => ({ value: parseFloat(v), unit: "px" });
const ext = (status, source, more = {}) => ({ [NS]: { status, source, ...more } });

function blockOf(css, selectorRegex) {
  const m = css.match(new RegExp(selectorRegex + "\\s*\\{([^}]*)\\}", "s"));
  if (!m) throw new Error("block not found: " + selectorRegex);
  const vars = {};
  for (const line of m[1].split(";")) {
    const mm = line.replace(/\/\*.*?\*\//gs, "").match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (mm) vars[mm[1]] = mm[2].replace(/\s+/g, " ");
  }
  return vars;
}

const tokensCss = fs.readFileSync(path.join(root, "shared", "tokens.css"), "utf8");
const dark = blockOf(tokensCss, "(?:^|\\n):root(?!\\[)");
const light = blockOf(tokensCss, ':root\\[data-theme="light"\\]');
const { SPRING } = await import(pathToFileURL(path.join(root, "shared", "motion.js")).href);

/* ---------- colour groups ---------- */
const SRC = "shared/tokens.css";
function colorGroup(vars, mode) {
  const names = ["bg", "bg-elev", "card", "card-2", "line", "line-strong", "text", "text-2", "text-3", "accent", "green", "blue", "yellow", "red", "purple", "pink"];
  const g = {};
  for (const n of names) {
    const raw = vars[`--${n}`] ?? dark[`--${n}`];
    const c = parseColor(raw);
    if (!c) throw new Error(`cannot parse --${n}: ${raw}`);
    g[n] = { $type: "color", $value: c, $extensions: ext("existing", `${SRC} --${n} (${mode})`, { css: `--${n}` }) };
  }
  return g;
}

/* ---------- font / radius / shadow ---------- */
const fontFamily = dark["--font"].split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
function parseShadow(str) {
  const m = str.match(/^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?\s+(rgba?\([^)]+\))$/);
  const c = parseColor(m[4]);
  return { color: c, offsetX: px(m[1]), offsetY: px(m[2]), blur: px(m[3]), spread: px(0) };
}

/* ---------- springs ---------- */
const springTok = (k, c, status, source, desc) => ({
  $type: "number",
  $description: desc,
  $value: undefined,
  stiffness: { $type: "number", $value: k },
  damping: { $type: "number", $value: c },
  mass: { $type: "number", $value: 1 },
  $extensions: ext(status, source),
});
const sp = (name, c, status, source, desc) => {
  const t = springTok(c.stiffness, c.damping, status, source, desc);
  delete t.$value; delete t.$type; // group, not a token
  const zeta = +(c.damping / (2 * Math.sqrt(c.stiffness))).toFixed(2);
  t.$description = `${desc} ζ=${zeta}`;
  return [name, t];
};

const springs = Object.fromEntries([
  // existing presets (shared/motion.js)
  sp("snappy", SPRING.snappy, "existing", "shared/motion.js SPRING.snappy", "Small controls, indicators. Barely overshoots."),
  sp("bouncy", SPRING.bouncy, "existing", "shared/motion.js SPRING.bouncy", "Playful press/release, expressive moments (≈20% overshoot)."),
  sp("gentle", SPRING.gentle, "existing", "shared/motion.js SPRING.gentle", "Default for position, size, opacity. Critically damped, no overshoot."),
  sp("island", SPRING.island, "existing", "shared/motion.js SPRING.island", "Live Activity pill morph (≈7% overshoot)."),
  // character springs found hard-coded in face/face.js
  sp("face-squash", { stiffness: 260, damping: 12 }, "hardcoded", "face/face.js sqX/sqY", "Character squash & stretch. ζ<0.4 = jelly."),
  sp("face-blink", { stiffness: 520, damping: 30 }, "hardcoded", "face/face.js eyeOpen", "Eyelid close/open."),
  sp("face-sleepy", { stiffness: 60, damping: 14 }, "hardcoded", "face/face.js sleepy", "Slow state blend (awake ↔ sleepy)."),
  sp("face-jiggle", { stiffness: 180, damping: 9 }, "hardcoded", "face/face.js jiggle", "Dizzy jiggle envelope."),
  // proposed semantic aliases (Material-3-style spatial vs effects split)
  sp("spatial-fast", SPRING.snappy, "proposed", "design-bible/02-motion.md", "Position/size/rotation of small elements. Alias of snappy."),
  sp("spatial-default", SPRING.island, "proposed", "design-bible/02-motion.md", "Position/size of medium elements. Alias of island."),
  sp("spatial-slow", { stiffness: 170, damping: 22 }, "proposed", "design-bible/02-motion.md", "Large surfaces (drawers, sheets). ζ≈0.84."),
  sp("effects-default", { stiffness: 500, damping: 40 }, "hardcoded", "overlays/live-activity/live-activity.js contentAlpha", "Opacity/colour. MUST NOT overshoot (ζ≈0.89)."),
  sp("effects-slow", SPRING.gentle, "proposed", "design-bible/02-motion.md", "Slow cross-fades. Alias of gentle."),
]);

/* ---------- extras (spacing, type scale, motion, AI states …) ---------- */
const dur = (ms) => ({ $type: "duration", $value: { value: ms, unit: "ms" } });
const bez = (a) => ({ $type: "cubicBezier", $value: a });
const dim = (v, status = "proposed", source = "design-bible/01-foundations.md") => ({ $type: "dimension", $value: px(v), $extensions: ext(status, source) });
const colr = (hex, status, source, desc) => ({ $type: "color", $value: parseColor(hex), ...(desc ? { $description: desc } : {}), $extensions: ext(status, source) });

const tokens = {
  $schema: "https://www.designtokens.org/schemas/2025.10/format.json",
  $description:
    "grok-bot-face design tokens. Generated by design-bible/tokens/generate.mjs from shared/tokens.css and shared/motion.js. Light/dark are separate groups because the 2025.10 format has no modes.",
  color: {
    $description: "Existing palette (dark is the default theme; light is [data-theme=light]).",
    dark: colorGroup(dark, "dark"),
    light: colorGroup(light, "light"),
    brand: {
      blue: colr("#2A92FE", "hardcoded", "face/index.html #blob fill; face/shape.js", "The avatar body. 3.16:1 against white eyes: fine as a graphic, NEVER as text colour."),
      "on-brand": colr("#070708", "proposed", "design-bible/01-foundations.md", "Text on #2A92FE: 6.37:1. White text on brand blue is only 3.16:1 (fails AA for text)."),
      "text-on-light": colr("#1A66C8", "proposed", "design-bible/01-foundations.md", "Brand-hued text/links on white (5.56:1)."),
      "eye": colr("#FFFFFF", "hardcoded", "face/index.html eye fill"),
    },
    focus: {
      ring: colr("#5EB0FF", "hardcoded", "overlays/live-activity/style.css .la-pill:focus-visible", "Outer ring: 9.1:1 on #000."),
      "ring-inner": colr("#000000", "hardcoded", "overlays/live-activity/style.css .la-pill:focus-visible", "Inner ring: separates the outer ring on light backgrounds."),
    },
    state: {
      $description: "AI-agent state colours. ALWAYS paired with a label/icon (never colour alone: WCAG 1.4.1).",
      idle: colr("#2A92FE", "proposed", "design-bible/05-ai-agent-design.md"),
      listening: colr("#5EB0FF", "proposed", "design-bible/05-ai-agent-design.md"),
      thinking: colr("#BF5AF2", "proposed", "design-bible/05-ai-agent-design.md"),
      working: colr("#0A84FF", "proposed", "design-bible/05-ai-agent-design.md"),
      "needs-approval": colr("#FFB020", "proposed", "design-bible/05-ai-agent-design.md", "Amber: 11:1 on #070708."),
      success: colr("#30D158", "proposed", "design-bible/05-ai-agent-design.md"),
      error: colr("#FF453A", "proposed", "design-bible/05-ai-agent-design.md"),
      sleeping: colr("#8F8F92", "proposed", "design-bible/05-ai-agent-design.md"),
    },
    pill: {
      bg: colr("#000000", "hardcoded", "overlays/live-activity/style.css .la-pill", "Opaque black like the Dynamic Island (HIG: black opaque background)."),
      fg: colr("#FFFFFF", "hardcoded", "overlays/live-activity/style.css .la-pill"),
    },
  },
  radius: {
    sm: { $type: "dimension", $value: px(dark["--r-sm"]), $extensions: ext("existing", `${SRC} --r-sm`) },
    md: { $type: "dimension", $value: px(dark["--r-md"]), $extensions: ext("existing", `${SRC} --r-md`) },
    lg: { $type: "dimension", $value: px(dark["--r-lg"]), $extensions: ext("existing", `${SRC} --r-lg`) },
    pill: { $type: "dimension", $value: px(dark["--r-pill"]), $extensions: ext("existing", `${SRC} --r-pill`) },
    "pill-expanded": dim(36, "hardcoded", "overlays/live-activity/style.css .la-pill.is-expanded"),
  },
  font: {
    family: { base: { $type: "fontFamily", $value: fontFamily, $extensions: ext("existing", `${SRC} --font`) } },
    weight: { regular: { $type: "fontWeight", $value: 400 }, medium: { $type: "fontWeight", $value: 500 }, semibold: { $type: "fontWeight", $value: 600 }, bold: { $type: "fontWeight", $value: 700 } },
    size: {
      $description: "Proposed scale distilled from the 11–64px sizes found in the repo. Floor for readable text is 12px; 11px only for non-essential uppercase tags.",
      xs: dim(12), sm: dim(13), md: dim(15), lg: dim(17), xl: dim(20), "2xl": dim(24), "3xl": dim(34), "4xl": dim(48),
    },
    lineHeight: { tight: { $type: "number", $value: 1.2 }, snug: { $type: "number", $value: 1.35 }, normal: { $type: "number", $value: 1.5 } },
  },
  space: {
    $description: "4-pt scale (same steps as ji-hun-git.github.io/assets/site.css --space-*; the repo currently uses ad-hoc px).",
    1: dim(4), 2: dim(8), 3: dim(12), 4: dim(16), 5: dim(20), 6: dim(24), 8: dim(32), 10: dim(40),
  },
  size: {
    "target-min": dim(24, "proposed", "WCAG 2.2 SC 2.5.8 (AA) minimum pointer target"),
    "target-comfortable": dim(44, "proposed", "Recommended pointer/touch target"),
    "pill-dot": dim(14, "hardcoded", "overlays/live-activity/live-activity.js startCollapse()"),
    "pill-compact-height": dim(44, "hardcoded", "overlays/live-activity/live-activity.js initial h"),
    "pill-expanded-min-height": dim(64, "hardcoded", "overlays/live-activity/live-activity.js measure()"),
    "island-window-width": dim(520, "hardcoded", "desktop/src/main.js createIsland()"),
    "island-window-height": dim(150, "hardcoded", "desktop/src/main.js createIsland()"),
    "face-window": dim(220, "hardcoded", "desktop/src/main.js createFace()"),
  },
  shadow: {
    base: { $type: "shadow", $value: parseShadow(dark["--shadow"]), $extensions: ext("existing", `${SRC} --shadow`) },
    pill: { $type: "shadow", $value: parseShadow("0 20px 40px rgba(0,0,0,0.35)"), $extensions: ext("hardcoded", "overlays/live-activity/style.css .la-pill") },
  },
  motion: {
    duration: {
      $description: "Proposed duration scale. UI transitions ≤300ms (Emil Kowalski rule of thumb); springs are timed by physics, not by these.",
      instant: dur(0), fast: dur(120), base: dur(200), slow: dur(320), deliberate: dur(500),
      "blink-close": { ...dur(90), $extensions: ext("hardcoded", "face/face.js blinker (0.09 s)") },
    },
    easing: {
      "out-expo": { ...bez([0.22, 1, 0.36, 1]), $extensions: ext("hardcoded", "10× in overlays/*/style.css") },
      "overshoot": { ...bez([0.34, 1.56, 0.64, 1]), $extensions: ext("hardcoded", "24× in overlays/*/style.css") },
      "overshoot-soft": { ...bez([0.34, 1.3, 0.64, 1]), $extensions: ext("hardcoded", "6× in overlays/*/style.css") },
      "m3-effects-default": { ...bez([0.34, 0.8, 0.34, 1]), $description: "Material 3 web conversion, default effects (200 ms).", $extensions: ext("proposed", "https://m3.material.io/styles/motion/overview/specs") },
      "m3-expressive-fast-spatial": { ...bez([0.42, 1.67, 0.21, 0.9]), $description: "Material 3 web conversion, expressive fast spatial (350 ms).", $extensions: ext("proposed", "https://m3.material.io/styles/motion/overview/specs") },
    },
    spring: springs,
    face: {
      "breath-period": { $type: "duration", $value: { value: 3600, unit: "ms" }, $extensions: ext("hardcoded", "face/face.js CFG.breathPeriod") },
      "idle-wander-after": { $type: "duration", $value: { value: 4000, unit: "ms" }, $extensions: ext("hardcoded", "face/face.js CFG.idleWanderAfter") },
      "idle-sleep-after": { $type: "duration", $value: { value: 12000, unit: "ms" }, $extensions: ext("hardcoded", "face/face.js CFG.idleSleepAfter") },
      "eye-travel": { $type: "number", $value: 34, $description: "Max eye offset in avatar units (viewBox 544 wide).", $extensions: ext("hardcoded", "face/face.js CFG.eyeTravel") },
    },
  },
};

/* ---------- CSS output ---------- */
function cssColor(c) {
  if (c.alpha !== undefined) {
    const [r, g, b] = c.components.map((v) => Math.round(v * 255));
    return `rgba(${r}, ${g}, ${b}, ${c.alpha})`;
  }
  return c.hex.toLowerCase();
}
const lines = [];
const push = (s = "") => lines.push(s);
push("/* design-bible/tokens/bible-tokens.css — GENERATED by tokens/generate.mjs. Do not edit by hand.");
push("   Existing variable names from shared/tokens.css are kept verbatim; new tokens are prefixed");
push("   (--brand-, --state-, --focus-, --space-, --fs-, --dur-, --ease-, --spring-). Import AFTER shared/tokens.css. */");
push(":root {");
push("  /* ----- existing (dark) ----- */");
for (const [k, t] of Object.entries(tokens.color.dark)) push(`  --${k}: ${cssColor(t.$value)};`);
for (const k of ["sm", "md", "lg", "pill"]) push(`  --r-${k}: ${tokens.radius[k].$value.value}px;`);
push(`  --r-pill-expanded: 36px;`);
push("");
push("  /* ----- brand / focus / state (new) ----- */");
for (const [k, t] of Object.entries(tokens.color.brand)) push(`  --brand-${k}: ${cssColor(t.$value)};`);
for (const [k, t] of Object.entries(tokens.color.focus)) push(`  --focus-${k}: ${cssColor(t.$value)};`);
for (const [k, t] of Object.entries(tokens.color.state)) if (!k.startsWith("$")) push(`  --state-${k}: ${cssColor(t.$value)};`);
push("");
push("  /* ----- spacing, type, size (new) ----- */");
for (const k of [1, 2, 3, 4, 5, 6, 8, 10]) push(`  --space-${k}: ${tokens.space[k].$value.value}px;`);
for (const [k, t] of Object.entries(tokens.font.size)) if (!k.startsWith("$")) push(`  --fs-${k}: ${t.$value.value}px;`);
push(`  --target-min: 24px;`);
push(`  --target-comfortable: 44px;`);
push("");
push("  /* ----- motion (new + existing hard-coded values) ----- */");
for (const [k, t] of Object.entries(tokens.motion.duration)) if (!k.startsWith("$")) push(`  --dur-${k}: ${t.$value.value}ms;`);
for (const [k, t] of Object.entries(tokens.motion.easing)) push(`  --ease-${k}: cubic-bezier(${t.$value.join(", ")});`);
for (const [k, t] of Object.entries(tokens.motion.spring)) push(`  --spring-${k}-stiffness: ${t.stiffness.$value}; --spring-${k}-damping: ${t.damping.$value};`);
push("}");
push("");
push(':root[data-theme="light"] {');
for (const [k, t] of Object.entries(tokens.color.light)) push(`  --${k}: ${cssColor(t.$value)};`);
push("}");
push("");
push("/* Reduced motion: springs are driven from JS (see shared/motion.js watchReducedMotion) —");
push("   CSS can only zero CSS transitions. Keep both. */");
push("@media (prefers-reduced-motion: reduce) {");
push("  :root { --dur-fast: 0ms; --dur-base: 0ms; --dur-slow: 0ms; --dur-deliberate: 0ms; }");
push("}");
push("");
push("/* Focus ring utility — two-tone so it works on light and dark surfaces (WCAG 1.4.11 / 2.4.7). */");
push(".focus-ring:focus-visible {");
push("  outline: none;");
push("  box-shadow: 0 0 0 2px var(--focus-ring-inner), 0 0 0 5px var(--focus-ring);");
push("}");

const jsonOut = JSON.stringify(tokens, null, 2) + "\n";
const cssOut = lines.join("\n") + "\n";
const jf = path.join(here, "tokens.json");
const cf = path.join(here, "bible-tokens.css");
if (process.argv.includes("--check")) {
  const stale = !fs.existsSync(jf) || fs.readFileSync(jf, "utf8") !== jsonOut || fs.readFileSync(cf, "utf8") !== cssOut;
  console.log(stale ? "tokens are STALE — run: node design-bible/tokens/generate.mjs" : "tokens are up to date");
  process.exit(stale ? 1 : 0);
}
fs.writeFileSync(jf, jsonOut);
fs.writeFileSync(cf, cssOut);
const count = JSON.stringify(tokens).match(/"\$value"/g).length;
console.log(`wrote tokens.json (${count} values) and bible-tokens.css`);
