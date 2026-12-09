/**
 * Copies the shared web components (face, overlays, shared, assets) from the
 * repo root into desktop/web so the packaged app ships the SAME files that
 * GitHub Pages serves — no duplicated component code.
 */
const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..", "..");
const dest = path.resolve(__dirname, "..", "web");
const DIRS = ["shared", "face", "overlays", "assets"];

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
for (const d of DIRS) {
  const src = path.join(repoRoot, d);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(dest, d), { recursive: true });
}
console.log(`[sync-web] copied ${DIRS.join(", ")} → ${path.relative(process.cwd(), dest)}`);
