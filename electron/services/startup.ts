import { app } from 'electron';
import fs from 'fs';
import path from 'path';
import os from 'os';

const STARTUP_DIR = path.join(
  os.homedir(),
  'AppData',
  'Roaming',
  'Microsoft',
  'Windows',
  'Start Menu',
  'Programs',
  'Startup',
);

const VBS_PATH = path.join(STARTUP_DIR, 'WHISPER_FLOW.vbs');

export function setWindowsStartup(enabled: boolean): { ok: boolean; path: string } {
  try {
    if (!enabled) {
      if (fs.existsSync(VBS_PATH)) fs.unlinkSync(VBS_PATH);
      return { ok: true, path: VBS_PATH };
    }

    fs.mkdirSync(STARTUP_DIR, { recursive: true });
    const exePath = process.execPath.replace(/"/g, '""');
    const appDir = (app.isPackaged ? path.dirname(process.execPath) : path.resolve(__dirname, '..')).replace(/"/g, '""');
    const cmd = app.isPackaged
      ? `"""${exePath}"" --background"`
      : `"""${exePath}"" . --background"`;
    const vbs = [
      'Set WshShell = CreateObject("WScript.Shell")',
      `WshShell.CurrentDirectory = "${appDir}"`,
      `WshShell.Run ${cmd}, 0, False`,
    ].join('\r\n');

    fs.writeFileSync(VBS_PATH, vbs, 'utf8');
    return { ok: true, path: VBS_PATH };
  } catch {
    return { ok: false, path: VBS_PATH };
  }
}
