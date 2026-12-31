import { app, powerMonitor } from 'electron';
import path from 'path';
import { WhisperDatabase } from './services/database';
import { LocalWhisperEngine } from './services/whisperEngine';
import { HotkeyManager } from './services/hotkeys';
import { setWindowsStartup } from './services/startup';
import { createAppWindows, type AppWindows } from './windows';
import { registerIpcHandlers } from './ipcHandlers';
import type { PillEventPayload } from './types';

let db: WhisperDatabase;
let windows: AppWindows;
let hotkeys: HotkeyManager;
let isRecording = false;
let lastDictationMode: 'ptt' | 'handsfree' = 'ptt';

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

function broadcastPill(payload: PillEventPayload): void {
  if (!windows) return;
  windows.status.webContents.send('pill:state', payload);
  windows.hub.webContents.send('pill:state', payload);
}

function setRecording(active: boolean, locked = false): void {
  if (isRecording === active) return;
  isRecording = active;
  if (active) {
    lastDictationMode = locked ? 'handsfree' : 'ptt';
    if (!windows.status.isVisible()) windows.status.showInactive();
    broadcastPill({ status: locked ? 'locked' : 'listening' });
    windows.hub.webContents.send('dictation:command', 'start');
  } else {
    windows.hub.webContents.send('dictation:command', 'stop');
  }
}

app.on('second-instance', () => {
  if (windows?.status && !windows.status.isVisible()) {
    windows.status.showInactive();
    windows.status.setAlwaysOnTop(true, 'screen-saver');
  }
  if (windows?.hub) {
    if (windows.hub.isMinimized()) windows.hub.restore();
    windows.hub.show();
    windows.hub.focus();
  }
});

app.whenReady().then(() => {
  const userData = app.getPath('userData');
  const startHidden = process.argv.includes('--background');
  db = new WhisperDatabase(path.join(userData, 'whisper_flow.sqlite'));
  const settings = db.getSettings();
  setWindowsStartup(settings.launchAtStartup);

  const whisper = new LocalWhisperEngine(userData, (progress) => {
    windows?.hub.webContents.send('whisper:progress', progress);
    windows?.status.webContents.send('whisper:progress', progress);
  });

  const toggleDictation = () => setRecording(!isRecording, true);
  windows = createAppWindows(toggleDictation, startHidden);

  hotkeys = new HotkeyManager({
    onToggleDictation: toggleDictation,
    onPushStart: () => setRecording(true, false),
    onPushStop: () => setRecording(false, false),
  });
  hotkeys.register(settings.hotkey);

  registerIpcHandlers({
    db,
    whisper,
    hotkeys,
    windows,
    broadcastPill,
    toggleDictation,
    getLastMode: () => lastDictationMode,
  });

  powerMonitor.on('suspend', () => {
    if (isRecording) setRecording(false);
  });
  powerMonitor.on('resume', () => {
    hotkeys.register(db.getSettings().hotkey);
  });
});

app.on('before-quit', () => {
  (app as unknown as { isQuitting?: boolean }).isQuitting = true;
  hotkeys?.dispose();
  db?.close();
});

app.on('window-all-closed', () => {
  // Keep running in system tray with floating pill active
});
