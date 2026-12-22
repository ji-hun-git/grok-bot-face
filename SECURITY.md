# Security Policy

## Reporting a vulnerability

If you find a security issue in the web overlays, iframe embed mode, or the Windows Electron desktop app, please report it privately:

- Use GitHub's private vulnerability reporting on this repository, or
- Email **chaejihun@kaist.ac.kr** with reproduction steps.

## Scope

- **Web components (`face/`, `overlays/`, `shared/`):** Static HTML/CSS/JS with no backend or telemetry.
- **Desktop app (`desktop/`):** Electron overlay wrapper for Windows. Please report any unsanitized notification text rendering, unsafe IPC exposure, or preload-boundary issues.
