# Contributing to Motion UI (grok-bot-face)

Contributions to the web overlays, spring physics, accessibility checks, Design Bible, or Windows Electron desktop app are welcome.

## Local web development

Serve the repository root without a build step:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Verification checks

Run the Design Bible contrast and spring-parameter checks before opening a PR:

```bash
node design-bible/tools/contrast.mjs
node design-bible/tools/springs.mjs
```

For changes under `desktop/`:

```bash
cd desktop
npm install
npm run smoke
```

Please review `design-bible/08-review-checklist.md` for motion, contrast, keyboard focus, and reduced-motion requirements.
