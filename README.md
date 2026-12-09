<div align="center">

# Motion UI — bot face & animated overlays

**A growing collection of smooth, physical, dependency-free motion components — featuring a bot face that follows your cursor — plus a Windows desktop companion.**

[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-black?logo=github)](https://ji-hun-git.github.io/grok-bot-face/)
[![Windows release](https://img.shields.io/github/v/release/ji-hun-git/grok-bot-face?label=windows%20app&color=555)](https://github.com/ji-hun-git/grok-bot-face/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-888)](LICENSE)

**[Live demo →](https://ji-hun-git.github.io/grok-bot-face/)**  ·  **[Download for Windows →](https://github.com/ji-hun-git/grok-bot-face/releases/latest)**

<img src="assets/gallery.png" alt="Gallery landing page" width="820" />

</div>

---

## ✨ Components

| Component | Demo | What it does |
|-----------|------|--------------|
| 🤖 **Bot face** | [`/face/`](https://ji-hun-git.github.io/grok-bot-face/face/) | Original minimal bot whose eyes follow your cursor (and touch), with natural blinking, breathing, idle wandering, sleepy, happy, surprised and dizzy reactions. |
| 🏝️ **Live Activity pill** | [`/overlays/live-activity/`](https://ji-hun-git.github.io/grok-bot-face/overlays/live-activity/) | Dynamic-Island-style pill with 13 variants, each with its own icon micro-animation; dot-collapse spring morph between them; auto-cycle, click to advance, hover to expand. |
| 🧲 **Physics tab switchers** | [`/overlays/tab-switchers/`](https://ji-hun-git.github.io/grok-bot-face/overlays/tab-switchers/) | Segmented squash pill, spotlight nav, radial HUD, elastic rubber-band toggle, vertical sidebar line, parallax tilt card. |
| 🫧 **Liquid glass controls** | [`/overlays/liquid-glass/`](https://ji-hun-git.github.io/grok-bot-face/overlays/liquid-glass/) | Refractive glass (backdrop-filter + SVG displacement) over a drifting gradient; hover/press squash; Deploy → spinner → “Deployed ✓”; droplet tab indicator. |
| 📊 **Live widgets grid** | [`/overlays/widgets/`](https://ji-hun-git.github.io/grok-bot-face/overlays/widgets/) | 15 dark cards with live data: ticking tabular numbers, sparkline, rings, EKG, timers, steps bars, music progress, sunset arc, checklist. |
| ⬛ **Flat widget board** | [`/overlays/widget-board/`](https://ji-hun-git.github.io/grok-bot-face/overlays/widget-board/) | Flat dark squares: chevron path morph, Start → stop morph, swipe-to-archive, chat bubble stack, compass spring, habit dots pop, checklist, teleprompter, live captions. |
| 🎙️ **Voice recorder pill** | [`/overlays/voice-recorder/`](https://ji-hun-git.github.io/grok-bot-face/overlays/voice-recorder/) | Liquid-glass pill whose glow reacts to your microphone (`getUserMedia`, simulated fallback), click squash, blob-edge wobble while recording, centisecond timer. |
| 🗂️ **Side navigation drawer** | [`/overlays/side-drawer/`](https://ji-hun-git.github.io/grok-bot-face/overlays/side-drawer/) | Slim icon rail + spring-sliding drawer, sliding selection highlight, nested document tree, search. Toggle with the button or `Ctrl+B`. |

<div align="center">
<img src="assets/face-demo.gif" alt="Bot face demo" width="560" />
<br /><sub>Bot face — cursor tracking, blinking, surprised, happy</sub>
<br /><br />
<img src="assets/live-activity.gif" alt="Live Activity pill demo" width="560" />
<br /><sub>Live Activity pill — dot-collapse morph between variants, hover to expand</sub>
</div>

## 🤖 Bot face

- **Cursor / touch tracking** — pupils follow the pointer with clamped travel; the head tilts and shifts with parallax.
- **Natural blinking** — random intervals with occasional double blinks; a soft closed-eye line keeps the blink readable.
- **Idle behaviour** — gentle breathing float; after ~3.5 s idle the eyes wander; after ~11 s the eyes get sleepy with floating “z z z”.
- **Reactions** — cursor near the face → happy ^ ^ squint; click/tap → surprised wide eyes, “o” mouth and a spring bounce; fast cursor → dizzy (pupils shrink/pulse, head wobble).
- **Keys** — `1` auto · `2` happy · `3` sleepy · `T` cycle themes (mono / aurora / ember).
- Respects `prefers-reduced-motion`, responsive and touch friendly.

## 🪟 Windows desktop app

The [`/desktop`](desktop/) folder contains an Electron app with three transparent, frameless, always-on-top overlays:

1. **Live Activity island** — the pill docked at the top-center of the primary display, showing real system data: clock, battery (`navigator.getBattery`), CPU and memory usage (Node `os`). Hover to expand, right-click to advance. Click-through when the cursor is not over the pill.
2. **Desktop widgets** *(optional, off by default)* — a transparent board of draggable live widget cards; positions are saved to `settings.json` in the app's user-data folder.
3. **Bot face companion** — a small floating face whose eyes follow the **global** cursor (`screen.getCursorScreenPoint()` polling). Drag it anywhere; its position is remembered.

**Tray icon** toggles each overlay, sends a test notification, toggles *Launch at startup*, and quits.
**Global shortcut** `Ctrl+Alt+G` shows/hides all overlays.

**Local notification API** — push a live activity from any script:

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:47653/notify -ContentType 'application/json' -Body '{"title":"Build finished","body":"All checks passed"}'
```

Download the **portable .exe** (`GrokBotFace-Desktop-0.1.0-portable.exe`) from the [latest release](https://github.com/ji-hun-git/grok-bot-face/releases/latest).

> **Release CI:** a GitHub Actions workflow for `windows-latest` that builds the NSIS installer + portable .exe on every `v*` tag and attaches them to the release is included as [`desktop/ci/release.yml`](desktop/ci/release.yml). It isn't active under `.github/workflows/` because the push token lacks the `workflow` scope. To enable it, copy it to `.github/workflows/release.yml` (GitHub web UI → *Add file*, or a token with `workflow` scope). Until then the v0.1.0 portable .exe was built with electron-builder on Linux. The NSIS installer step needs a working 32-bit Wine there, so it hasn't been produced yet.

> The builds are unsigned, so Windows SmartScreen may show a warning on first launch (“More info” → “Run anyway”).

## 🧱 Project structure

```
/
├─ index.html               gallery landing (live iframe previews)
├─ shared/
│  ├─ motion.js             spring solver, damping, squash/stretch, Ticker, shared rAF loop
│  └─ tokens.css, demo.css  design tokens + demo page chrome
├─ face/                    bot face
├─ overlays/
│  ├─ live-activity/  tab-switchers/  liquid-glass/  widgets/
│  └─ widget-board/   voice-recorder/ side-drawer/
├─ desktop/                 Electron app (Windows) — copies the web components at build time
├─ assets/                  screenshots, GIFs, favicon
└─ PLAN.md                  component list, motion system, desktop architecture, milestones
```

All motion runs on **one spring solver** (`Spring` in `shared/motion.js`, semi-implicit Euler with 120 Hz sub-steps) so every component shares the same physical feel. Presets: `snappy`, `bouncy`, `gentle`, `island`.

## 🚀 Run locally

No build step — any static server works:

```bash
git clone https://github.com/ji-hun-git/grok-bot-face.git
cd grok-bot-face
python -m http.server 8000
# open http://localhost:8000
```

Desktop app:

```bash
cd desktop
npm install
npm start          # syncs the web components into desktop/web, then launches Electron
npm run smoke      # loads all overlays and exits (used for CI-style checks)
npm run dist       # builds NSIS + portable .exe (Windows or CI)
```

## 🔌 Embed

Each component is a plain page, so it can be embedded with an iframe (add `?embed=1` to hide the page chrome):

```html
<iframe src="https://ji-hun-git.github.io/grok-bot-face/face/?embed=1"
        style="width:480px;height:480px;border:0" title="Bot face"></iframe>
```

The Live Activity pill can also be reused as a module:

```js
import { LiveActivityPill } from "./overlays/live-activity/live-activity.js";
const pill = new LiveActivityPill(document.getElementById("la"), { autoCycle: 3.2 });
pill.next();
```

## 🙏 Credits & inspiration

These components are **original implementations**, inspired by the motion ideas in posts and projects by:

- [@abu_uiuxdesign](https://x.com/abu_uiuxdesign) — Live Activities pill & live widgets
- [@VaneAILab](https://x.com/VaneAILab) — physics tab switchers
- [@kaolti](https://x.com/kaolti) / kitesmotion — liquid glass voice recorder
- [@desdivj](https://x.com/desdivj) — flat animated widget board
- [@uiuxjosh](https://x.com/uiuxjosh) — side navigation drawer
- [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) — liquid glass refraction ideas

No third-party code or assets are included.

## 📄 License

[MIT](LICENSE) © 2026 Jihun Chae
