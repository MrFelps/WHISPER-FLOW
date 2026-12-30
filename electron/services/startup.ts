import { app } from 'electron';
import fs from 'fs';
import path from 'path';
import os from 'os';

const LEGACY_VBS_PATH = path.join(
  os.homedir(),
  'AppData',
  'Roaming',
  'Microsoft',
  'Windows',
  'Start Menu',
  'Programs',
  'Startup',
  'WHISPER_FLOW.vbs',
);

export function setWindowsStartup(enabled: boolean): { ok: boolean } {
  try {
    // Always remove legacy VBS launcher so Windows Script Host never runs
    if (fs.existsSync(LEGACY_VBS_PATH)) {
      fs.unlinkSync(LEGACY_VBS_PATH);
    }

    if (process.platform === 'win32') {
      app.setLoginItemSettings({
        openAtLogin: enabled,
        path: process.execPath,
        args: app.isPackaged ? ['--background'] : ['.', '--background'],
      });
    }
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
