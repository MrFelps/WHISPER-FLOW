import { BrowserWindow, Menu, Tray, app, nativeImage, screen } from 'electron';
import fs from 'fs';
import path from 'path';

export interface AppWindows {
  hub: BrowserWindow;
  status: BrowserWindow;
  scratchpad: BrowserWindow;
  tray: Tray | null;
}

function getRendererUrl(hash: string): string {
  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) return `${devUrl}#${hash}`;
  return `file://${path.join(__dirname, '../dist/index.html')}#${hash}`;
}

function resolveIconPath(ext: 'ico' | 'png'): string {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, `whisper-flow-icon.${ext}`);
  }
  return path.join(__dirname, `../dist/whisper-flow-icon.${ext}`);
}

function loadAppIcon(): Electron.NativeImage {
  for (const candidate of [resolveIconPath('ico'), resolveIconPath('png')]) {
    try {
      if (fs.existsSync(candidate)) {
        const img = nativeImage.createFromPath(candidate);
        if (!img.isEmpty()) return img;
      }
    } catch {
      // try next
    }
  }
  return nativeImage.createEmpty();
}

export function createAppWindows(onToggleDictation: () => void, startHidden = false): AppWindows {
  const preload = path.join(__dirname, 'preload.cjs');
  const display = screen.getPrimaryDisplay().workArea;
  const appIcon = loadAppIcon();

  const hub = new BrowserWindow({
    title: 'WHISPER FLOW',
    icon: appIcon.isEmpty() ? undefined : appIcon,
    width: 1350,
    height: 850,
    minWidth: 360,
    minHeight: 600,
    show: !startHidden,
    backgroundColor: '#fcfcfb',
    autoHideMenuBar: true,
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  hub.loadURL(getRendererUrl('/hub'));
  hub.on('close', (e) => {
    if (!(app as unknown as { isQuitting?: boolean }).isQuitting) {
      e.preventDefault();
      hub.hide();
    }
  });

  const pillWidth = 224;
  const pillHeight = 62;
  const status = new BrowserWindow({
    title: 'WHISPER FLOW Status',
    width: pillWidth,
    height: pillHeight,
    x: Math.round(display.x + (display.width - pillWidth) / 2),
    y: display.y,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    focusable: false,
    hasShadow: false,
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  status.setAlwaysOnTop(true, 'screen-saver');
  status.setVisibleOnAllWorkspaces(true);
  status.setIgnoreMouseEvents(true, { forward: true });
  status.once('ready-to-show', () => {
    status.showInactive();
    status.setAlwaysOnTop(true, 'screen-saver');
  });
  setTimeout(() => {
    if (!status.isDestroyed() && status.isVisible()) {
      status.setAlwaysOnTop(true, 'screen-saver');
      status.moveTop();
    }
  }, 5000);
  status.loadURL(getRendererUrl('/status'));

  const scratchpad = new BrowserWindow({
    title: 'WHISPER FLOW Scratchpad',
    icon: appIcon.isEmpty() ? undefined : appIcon,
    width: 500,
    height: 420,
    minWidth: 300,
    minHeight: 220,
    show: false,
    backgroundColor: '#fcfcfb',
    autoHideMenuBar: true,
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  scratchpad.loadURL(getRendererUrl('/scratchpad'));
  scratchpad.on('close', (e) => {
    e.preventDefault();
    scratchpad.hide();
  });

  let tray: Tray | null = null;
  try {
    const icoPath = resolveIconPath('ico');
    const trayImage = fs.existsSync(icoPath)
      ? icoPath
      : appIcon.resize({ width: 16, height: 16, quality: 'best' });
    tray = new Tray(trayImage);
    tray.setToolTip('WHISPER FLOW — Clique direito para opções ou Finalizar');
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Abrir WHISPER FLOW', click: () => { hub.show(); hub.focus(); } },
        { label: 'Iniciar / Parar Ditado (Ctrl+Alt+Space)', click: onToggleDictation },
        {
          label: 'Mostrar / Ocultar Pílula',
          click: () => {
            if (status.isVisible()) status.hide();
            else status.show();
          },
        },
        { label: 'Abrir Scratchpad', click: () => { scratchpad.show(); scratchpad.focus(); } },
        { type: 'separator' },
        {
          label: 'Finalizar WHISPER FLOW',
          click: () => {
            (app as unknown as { isQuitting?: boolean }).isQuitting = true;
            app.quit();
          },
        },
      ]),
    );
    tray.on('click', () => {
      hub.show();
      hub.focus();
    });
  } catch {
    tray = null;
  }

  return { hub, status, scratchpad, tray };
}
