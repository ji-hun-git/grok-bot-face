/**
 * Grok Bot Face Desktop — Electron main process.
 *
 * Windows (all transparent, frameless, always-on-top):
 *   1. Island    — Live Activity pill docked top-center of the primary display.
 *   2. Widgets   — optional board of draggable widget cards (positions persisted).
 *   3. Face      — small floating bot-face companion whose eyes follow the cursor.
 *
 * Overlays are click-through while the cursor is idle over empty areas; the
 * renderers report when the cursor is over an interactive element.
 *
 * The web components are the same files served by GitHub Pages (copied into
 * desktop/web by scripts/sync-web.js at build time).
 */
const { app, BrowserWindow, Tray, Menu, screen, ipcMain, globalShortcut, nativeImage } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
const http = require("http");

const SMOKE = process.argv.includes("--smoke-test");
const WEB_ROOT = app.isPackaged ? path.join(process.resourcesPath, "web") : path.join(__dirname, "..", "web");
const RENDERER = path.join(__dirname, "..", "renderer");

let islandWin = null;
let widgetsWin = null;
let faceWin = null;
let tray = null;
let apiServer = null;
const state = { island: true, widgets: false, face: true, allHidden: false };

/* ------------------------------------------------------------------ */
/* Settings persistence                                                */
/* ------------------------------------------------------------------ */
const settingsPath = () => path.join(app.getPath("userData"), "settings.json");
function loadSettings() {
  try {
    return JSON.parse(fs.readFileSync(settingsPath(), "utf8"));
  } catch {
    return {};
  }
}
function saveSettings(patch) {
  const s = { ...loadSettings(), ...patch };
  fs.writeFileSync(settingsPath(), JSON.stringify(s, null, 2));
  return s;
}

/* ------------------------------------------------------------------ */
/* Window helpers                                                      */
/* ------------------------------------------------------------------ */
function baseWindowOptions(extra = {}) {
  return {
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: true,
    show: false,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
    ...extra,
  };
}

function createIsland() {
  const { workArea } = screen.getPrimaryDisplay();
  const width = 520;
  const height = 150;
  islandWin = new BrowserWindow(
    baseWindowOptions({
      width,
      height,
      x: Math.round(workArea.x + workArea.width / 2 - width / 2),
      y: workArea.y + 4,
    })
  );
  islandWin.setAlwaysOnTop(true, "screen-saver");
  islandWin.setIgnoreMouseEvents(true, { forward: true });
  islandWin.loadFile(path.join(RENDERER, "island.html"));
  islandWin.once("ready-to-show", () => state.island && !state.allHidden && islandWin.showInactive());
}

function createWidgets() {
  const { workArea } = screen.getPrimaryDisplay();
  widgetsWin = new BrowserWindow(
    baseWindowOptions({
      width: Math.min(1120, workArea.width - 40),
      height: Math.min(720, workArea.height - 40),
      x: workArea.x + 40,
      y: workArea.y + 180,
      resizable: true,
    })
  );
  widgetsWin.setAlwaysOnTop(true, "floating");
  widgetsWin.loadFile(path.join(RENDERER, "widgets.html"));
  widgetsWin.once("ready-to-show", () => state.widgets && !state.allHidden && widgetsWin.showInactive());
}

function createFace() {
  const { workArea } = screen.getPrimaryDisplay();
  const size = 220;
  const saved = loadSettings().facePosition;
  faceWin = new BrowserWindow(
    baseWindowOptions({
      width: size,
      height: size,
      x: saved?.x ?? workArea.x + workArea.width - size - 32,
      y: saved?.y ?? workArea.y + workArea.height - size - 32,
    })
  );
  faceWin.setAlwaysOnTop(true, "floating");
  faceWin.loadFile(path.join(WEB_ROOT, "face", "index.html"), { query: { embed: "1", desktop: "1" } });
  faceWin.once("ready-to-show", () => state.face && !state.allHidden && faceWin.showInactive());
  faceWin.on("moved", () => {
    const [x, y] = faceWin.getPosition();
    saveSettings({ facePosition: { x, y } });
  });
  // Make the companion draggable: inject a drag region over the whole face.
  faceWin.webContents.on("did-finish-load", () => {
    faceWin.webContents.insertCSS(`
      html, body { background: transparent !important; }
      .bot { -webkit-app-region: drag; }
    `);
  });
}

const windows = () => [islandWin, widgetsWin, faceWin].filter((w) => w && !w.isDestroyed());

function applyVisibility() {
  const map = [
    [islandWin, state.island],
    [widgetsWin, state.widgets],
    [faceWin, state.face],
  ];
  for (const [w, on] of map) {
    if (!w || w.isDestroyed()) continue;
    if (on && !state.allHidden) w.showInactive();
    else w.hide();
  }
  updateTrayMenu();
}

/* ------------------------------------------------------------------ */
/* Global cursor polling → face companion + island hover               */
/* ------------------------------------------------------------------ */
function startCursorPolling() {
  setInterval(() => {
    const p = screen.getCursorScreenPoint();
    for (const [w, enabled] of [
      [faceWin, state.face],
      [islandWin, state.island],
    ]) {
      if (!w || w.isDestroyed() || !w.isVisible() || !enabled) continue;
      const b = w.getBounds();
      w.webContents.send("cursor", { x: p.x - b.x, y: p.y - b.y, inside: p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y && p.y <= b.y + b.height });
    }
  }, 16);
}

ipcMain.on("set-interactive", (e, on) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (!w) return;
  // Island: click-through unless the cursor is over the pill.
  if (w === islandWin) w.setIgnoreMouseEvents(!on, { forward: true });
});

/* ------------------------------------------------------------------ */
/* System stats (CPU / memory)                                         */
/* ------------------------------------------------------------------ */
let lastCpu = os.cpus();
function cpuUsage() {
  const now = os.cpus();
  let idle = 0;
  let total = 0;
  for (let i = 0; i < now.length; i++) {
    const a = lastCpu[i]?.times || now[i].times;
    const b = now[i].times;
    const idleDiff = b.idle - a.idle;
    const totalDiff = Object.keys(b).reduce((s, k) => s + (b[k] - (a[k] || 0)), 0);
    idle += idleDiff;
    total += totalDiff;
  }
  lastCpu = now;
  return total > 0 ? (1 - idle / total) * 100 : 0;
}
function startStats() {
  setInterval(() => {
    const stats = {
      cpu: cpuUsage(),
      mem: (1 - os.freemem() / os.totalmem()) * 100,
    };
    if (islandWin && !islandWin.isDestroyed()) islandWin.webContents.send("stats", stats);
  }, 2000);
}

/* ------------------------------------------------------------------ */
/* Local notification API: POST http://127.0.0.1:47653/notify          */
/* ------------------------------------------------------------------ */
function notify(payload) {
  if (islandWin && !islandWin.isDestroyed()) {
    if (!islandWin.isVisible() && !state.allHidden) islandWin.showInactive();
    islandWin.webContents.send("notify", payload);
  }
}
function startApi() {
  apiServer = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/notify") {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        try {
          const data = JSON.parse(body || "{}");
          notify({ title: String(data.title || "Notification"), body: String(data.body || "") });
          res.writeHead(200, { "content-type": "application/json" });
          res.end('{"ok":true}');
        } catch {
          res.writeHead(400);
          res.end('{"ok":false}');
        }
      });
      return;
    }
    res.writeHead(404);
    res.end();
  });
  apiServer.on("error", () => {});
  apiServer.listen(47653, "127.0.0.1");
}

/* ------------------------------------------------------------------ */
/* Widget positions                                                    */
/* ------------------------------------------------------------------ */
ipcMain.on("save-positions", (_e, pos) => saveSettings({ widgetPositions: pos }));
ipcMain.handle("load-positions", () => loadSettings().widgetPositions || {});

/* ------------------------------------------------------------------ */
/* Tray                                                                */
/* ------------------------------------------------------------------ */
function updateTrayMenu() {
  if (!tray) return;
  const launchAtLogin = app.getLoginItemSettings().openAtLogin;
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Live Activity island", type: "checkbox", checked: state.island, click: (m) => ((state.island = m.checked), applyVisibility()) },
      { label: "Desktop widgets", type: "checkbox", checked: state.widgets, click: (m) => ((state.widgets = m.checked), applyVisibility()) },
      { label: "Bot face companion", type: "checkbox", checked: state.face, click: (m) => ((state.face = m.checked), applyVisibility()) },
      { type: "separator" },
      { label: state.allHidden ? "Show overlays\tCtrl+Alt+G" : "Hide overlays\tCtrl+Alt+G", click: toggleAll },
      { label: "Send test notification", click: () => notify({ title: "Hello from the tray", body: "This is a test live activity." }) },
      { type: "separator" },
      {
        label: "Launch at startup",
        type: "checkbox",
        checked: launchAtLogin,
        click: (m) => {
          app.setLoginItemSettings({ openAtLogin: m.checked });
          updateTrayMenu();
        },
      },
      { type: "separator" },
      { label: "Quit", click: () => app.quit() },
    ])
  );
}

function toggleAll() {
  state.allHidden = !state.allHidden;
  applyVisibility();
}

function createTray() {
  const iconPath = path.join(__dirname, "..", "build", "tray.png");
  let icon = nativeImage.createFromPath(iconPath);
  if (icon.isEmpty()) icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip("Grok Bot Face Desktop");
  updateTrayMenu();
}

/* ------------------------------------------------------------------ */
/* App lifecycle                                                       */
/* ------------------------------------------------------------------ */
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();

app.whenReady().then(() => {
  const saved = loadSettings();
  if (saved.overlays) Object.assign(state, saved.overlays);
  if (SMOKE) Object.assign(state, { island: true, widgets: true, face: true });

  createIsland();
  createWidgets();
  createFace();
  createTray();
  startCursorPolling();
  startStats();
  startApi();

  globalShortcut.register("Control+Alt+G", toggleAll);

  // Persist overlay toggles
  setInterval(() => saveSettings({ overlays: { island: state.island, widgets: state.widgets, face: state.face } }), 5000);

  if (SMOKE) {
    const errors = [];
    for (const w of windows()) {
      w.webContents.on("console-message", (ev) => {
        const level = ev.level ?? 0;
        const message = ev.message ?? "";
        const isError = level === "error" || level === "warning" || (typeof level === "number" && level >= 2);
        if (isError && !message.includes("Electron Security Warning")) errors.push(message);
      });
      w.webContents.on("did-fail-load", (_e, code, desc, url) => errors.push(`load failed ${code} ${desc} ${url}`));
    }
    setTimeout(async () => {
      // Capture each overlay window for inspection
      const names = ["island", "widgets", "face"];
      const wins = [islandWin, widgetsWin, faceWin];
      for (let i = 0; i < wins.length; i++) {
        try {
          const img = await wins[i].webContents.capturePage();
          fs.writeFileSync(path.join(os.tmpdir(), `desktop-${names[i]}.png`), img.toPNG());
        } catch (e) {
          errors.push(`capture ${names[i]}: ${e.message}`);
        }
      }
      console.log(errors.length ? `[smoke] ERRORS:\n${errors.join("\n")}` : "[smoke] OK: all overlay windows loaded without errors");
      app.exit(errors.length ? 1 : 0);
    }, 6000);
  }
});

app.on("window-all-closed", (e) => {
  // Keep running in the tray
  e.preventDefault?.();
});
app.on("will-quit", () => {
  globalShortcut.unregisterAll();
  apiServer?.close();
});
