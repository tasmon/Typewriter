// Electron shell for Typewriter (desktop build of Typewriter Web).
// Loads the same static app the PWA uses, in a native window.
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

const isMac = process.platform === 'darwin';
let win;

async function createWindow() {
  // The web build's service worker must never run here: under file:// it
  // intercepts the page load and leaves a blank window (1.5.0/1.6.0 bug).
  // Clearing it (and its cache) repairs existing installs; documents are in
  // localStorage and are not touched.
  try { await session.defaultSession.clearStorageData({ storages: ['serviceworkers', 'cachestorage'] }); } catch (e) { console.error(e); }

  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 480,
    minHeight: 400,
    show: false,
    title: 'Typewriter',
    backgroundColor: '#2c2825',
    icon: path.join(__dirname, '..', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
    },
  });

  win.loadFile(path.join(__dirname, '..', 'index.html'));
  win.once('ready-to-show', () => win.show());
  // Never leave an invisible window if the first paint is slow.
  setTimeout(() => { if (win && !win.isDestroyed() && !win.isVisible()) win.show(); }, 4000);
  win.webContents.on('did-fail-load', (_e, code, desc, url) => console.error('Load failed:', code, desc, url));

  // Open external links (donation page, mailto:, etc.) in the user's browser,
  // never inside the app window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); }
  });
}

const template = [
  ...(isMac ? [{ role: 'appMenu' }] : []),
  { role: 'fileMenu' },
  { role: 'editMenu' },
  { role: 'viewMenu' },
  { role: 'windowMenu' },
  {
    role: 'help',
    submenu: [{ label: 'Project on GitHub', click: () => shell.openExternal('https://github.com/tasmon/Typewriter') }],
  },
];

// Single instance: focus the existing window instead of opening a second one
// (both would share the same localStorage).
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });

  app.on('window-all-closed', () => { if (!isMac) app.quit(); });
}
