# ⌨ Typewriter Web

A typewriter-themed Progressive Web App for distraction-free writing — rich text formatting, images, tables, real pagination, and Word/PDF/Markdown export. 100% client-side: no accounts, no server, no tracking.

![Version](https://img.shields.io/badge/Version-1.6.1-brown)
![PWA](https://img.shields.io/badge/PWA-installable-success)
![Privacy](https://img.shields.io/badge/privacy-zero%20tracking-blue)

## Features

- Rich text: bold, italic, underline, strikethrough, headings, alignment, lists, links
- Images with resize handles and a built-in crop tool
- Tables (click-and-drag grid insert)
- Real pagination measured from actual rendered content
- Export to .docx (real Office Open XML), .pdf (via print), .txt, .md, .html
- 12 themes, configurable page background (ruled/grid/dots/blank), adjustable font/size/line-height
- Typing sound schemes, including a soothing "Calm" preset
- Focus mode with an auto-hiding header
- Installable offline PWA — everything is stored in the browser via `localStorage`

## Project structure

```
.
├── index.html      # App shell and markup
├── app.js          # All application logic (editor, pagination, export, settings, audio)
├── style.css        # Styling and themes
├── sw.js            # Service worker (offline caching)
├── manifest.json     # PWA manifest
├── icon.png          # App icon (512×512, used for all manifest sizes)
├── electron/main.js  # Desktop app shell (Electron)
├── package.json      # Desktop build config (electron-builder)
├── .github/workflows/release.yml  # Builds desktop apps on version tags
└── README.md
```

The web app has no build step and no dependencies — it's plain HTML/CSS/JS that runs directly in a browser. The desktop wrapper is optional and only needed for the native apps.

## Local development

Because the app registers a service worker and fetches its own manifest/icons, open it through a local HTTP server rather than as a `file://` URL:

```bash
# from the project folder
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static file server works (`npx serve`, VS Code's Live Server, etc.) — the app itself needs no build/compile step, so refreshing the browser after an edit is enough.


### Notes specific to GitHub Pages

- **Relative paths**: `manifest.json`, `sw.js`, and `icon.png` are referenced with relative paths (`./`), so the app works whether it's served from the repo root or a subpath like `/repo-name/` — no changes needed.
- **HTTPS**: GitHub Pages serves over HTTPS by default, which is required for the service worker (PWA install/offline support) to register.
- **Updating after changes**: the service worker caches app files by version (see `CACHE_NAME` in `sw.js`). If you edit `app.js`/`style.css`/`index.html` and don't see changes reflected for returning visitors, bump the version string in `sw.js` — this forces the old cache to be replaced.
- **Custom domain**: optional — add a `CNAME` file to the repo root with your domain, and configure the DNS records GitHub's Pages docs specify.

## Deploying elsewhere

Since this is a static site, it can be hosted anywhere that serves static files: Netlify, Vercel, Cloudflare Pages, an S3 bucket, or your own web server. Just upload all files at the same directory level (don't separate `index.html` from `app.js`/`style.css`/`sw.js`/`manifest.json`/`icon.png` — they reference each other with relative paths) and serve over HTTPS if you want installable/offline PWA support.

## Desktop apps (Windows, macOS, Linux)

Typewriter is also packaged as a native desktop app with [Electron](https://www.electronjs.org/). The web app links to these downloads in **Settings → About**, and the [latest release](https://github.com/tasmon/Typewriter/releases/latest) always has:

| Platform | File |
|---|---|
| Windows | `Typewriter-Setup-Windows-x64.exe` (installer) or `Typewriter-Portable-Windows-x64.exe` |
| macOS | `Typewriter-macOS-arm64.dmg` (Apple Silicon) or `Typewriter-macOS-x64.dmg` (Intel) |
| Linux | `Typewriter-Linux-x86_64.AppImage` or `Typewriter-Linux-amd64.deb` |

File names don't contain the version, so `https://github.com/tasmon/Typewriter/releases/latest/download/<file>` always points at the newest build.

The builds are not code-signed, so Windows SmartScreen may warn on first launch (More info → Run anyway), and on macOS you may need to right-click the app → Open the first time.

### Building locally

```bash
npm install
npm start          # run the desktop app
npm run dist       # build installers for your current OS into dist/
```

### Publishing a release (automatic)

Releases are built by GitHub Actions (`.github/workflows/release.yml`). To ship an update:

1. Change `version` in `app.js` (e.g. `'1.7.0'`) and the matching `CACHE_NAME` in `sw.js`.
2. Push to `main` (or upload the files on GitHub).

The workflow sees the new version has no tag yet, builds Windows, macOS and Linux, creates the `v1.7.0` tag and publishes the release. Pushes that don't change the version don't build anything. You can also run the workflow by hand from the Actions tab: if the version is already released it only builds, and the files appear as artifacts on the run.

## Browser support

Works in current versions of Chrome, Edge, Firefox, and Safari. PWA install prompts and offline support depend on the browser's service worker support (all major desktop and mobile browsers support this today).

## Privacy

Everything — documents, settings, stats — is stored locally in the browser via `localStorage`. Nothing is sent to a server, because there is no server. Clearing your browser's site data for this app will erase saved documents, so use the built-in **Export All (JSON)** option in Settings → Data if you want a backup.

## Credits

Developer: Tasmon Islam | Email: tasmon@outlook.com
