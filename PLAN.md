# PLAN — Motion UI collection

A growing collection of polished, dependency-free motion components, featuring the
cursor-tracking **bot face**, plus a Windows desktop companion app that reuses the
same components.

## Goals

- Vanilla HTML/CSS/JS (ES modules). **No build step** for the web, so GitHub Pages
  serves the repo root directly.
- One motion system shared by every component (and by the desktop app).
- Original work: references are inspiration for *ideas and motion feel* only.
- 60 fps, `prefers-reduced-motion` respected, crisp type, mobile friendly.

## Components

| # | Component | Path | Highlights |
|---|-----------|------|------------|
| 0 | Bot face | `/face/` | cursor/touch tracking, blink + double blink, breathing, idle wander, sleepy, happy squint on proximity, surprised click bounce, dizzy on fast cursor, moods (1/2/3), themes (T) |
| 1 | Live Activity pill | `/overlays/live-activity/` | 13 variants, icon micro-animations, dot-collapse spring morph, auto-cycle + click, hover expand |
| 2 | Physics tab switchers | `/overlays/tab-switchers/` | segmented squash pill, spotlight nav, radial HUD, elastic toggle, vertical sidebar line, parallax tilt card |
| 3 | Liquid glass controls | `/overlays/liquid-glass/` | refraction via SVG displacement + backdrop-filter, hover/press squash, Deploy → spinner → Deployed ✓, droplet tab indicator |
| 4 | Live widgets grid | `/overlays/widgets/` | ~15 cards with ticking data: sparklines, rings, EKG, timers, steps, music |
| 5 | Flat widget board | `/overlays/widget-board/` | chevron morph, Start→stop morph, swipe-to-archive, bubble stack, compass, habit dots, checklist, teleprompter, captions |
| 6 | Voice recorder pill | `/overlays/voice-recorder/` | mic level via `getUserMedia` (simulated fallback), click squash, blob-edge wobble, timer |
| 7 | Side navigation drawer | `/overlays/side-drawer/` | icon rail + spring drawer, nested tree, soft panels |

Root `/` is a gallery that links to every component.

## Shared motion system (`/shared`)

- `motion.js`
  - `Spring` — damped spring solver (semi-implicit Euler with 120 Hz sub-steps),
    configurable `stiffness`, `damping`, `mass`. **The single solver used everywhere.**
  - `Spring2` — 2-D convenience wrapper (x, y) for positions/sizes.
  - `damp`, `lerp`, `clamp`, `smoothstep`, `rand`, reduced-motion watcher.
  - `squashStretch(velocity, amount)` — volume-preserving scale pair for pills/buttons.
  - `Ticker` — a spring-driven number that renders with `tabular-nums` (no layout shift).
  - `loop(fn)` — one shared rAF loop with dt clamping.
- `tokens.css` — colour, radius, type and shadow tokens (dark + light).

Spring presets: `snappy {400, 28}`, `bouncy {320, 16}`, `gentle {170, 26}`,
`island {420, 26}` (dot-collapse morph).

## File structure

```
/
├─ index.html              gallery landing
├─ gallery.css / gallery.js
├─ PLAN.md  README.md  LICENSE
├─ assets/                 favicon, screenshots, demo GIF
├─ shared/                 motion.js, tokens.css
├─ face/                   bot face (index.html, style.css, face.js)
├─ overlays/
│  ├─ live-activity/  tab-switchers/  liquid-glass/  widgets/
│  └─ widget-board/   voice-recorder/ side-drawer/
├─ desktop/                Electron app (Windows)
└─ .github/workflows/      release.yml (Windows build on tag)
```

## Windows desktop app (`/desktop`, Electron)

- **Island window** — transparent, frameless, always-on-top, docked top-center of the
  primary display. Hosts the Live Activity pill with real system data: clock/timer,
  battery, CPU, RAM. Expands on hover. Click-through when the cursor is outside the
  pill (`setIgnoreMouseEvents(true, { forward: true })` toggled by cursor hit-testing).
- **Widgets window** — optional transparent board of draggable widget cards; positions
  persisted to `userData/positions.json`.
- **Face companion** — small floating bot face; eyes follow the **global** cursor via
  `screen.getCursorScreenPoint()` polling (~60 Hz) sent over IPC.
- **Tray** — toggles for each overlay, launch at startup (`app.setLoginItemSettings`),
  quit. **Global shortcut** (Ctrl+Alt+G) shows/hides all overlays.
- Windows 11 Mica/acrylic through `backgroundMaterial` where supported.
- Reuses `/shared`, `/overlays/*` and `/face` files directly (packaged via
  electron-builder `extraResources`/files from the repo root), no duplicates.

## Milestones

1. Face complete, pushed, Pages live. ✅
2. PLAN.md + shared motion upgrades.
3. Overlays a–g, each with a demo page + gallery card.
4. Desktop app + tray + persistence.
5. GitHub Actions release (NSIS + portable) on tag `v0.1.0`, verified green.
6. README with hero media, links, credits.
