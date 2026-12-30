import { ipcMain, clipboard } from 'electron';
import type { WhisperDatabase } from './services/database';
import type { LocalWhisperEngine } from './services/whisperEngine';
import type { HotkeyManager } from './services/hotkeys';
import type { AppWindows } from './windows';
import { runDictationPipeline, type PipelineInput } from './services/dictationPipeline';
import { setWindowsStartup } from './services/startup';
import type { AppSettings, PillEventPayload } from './types';

export interface IpcContext {
  db: WhisperDatabase;
  whisper: LocalWhisperEngine;
  hotkeys: HotkeyManager;
  windows: AppWindows;
  broadcastPill: (payload: PillEventPayload) => void;
  toggleDictation: () => void;
  getLastMode: () => 'ptt' | 'handsfree';
}

export function registerIpcHandlers(ctx: IpcContext): void {
  const { db, whisper, hotkeys, windows, broadcastPill, getLastMode } = ctx;

  ipcMain.handle('settings:get', () => db.getSettings());
  ipcMain.handle('settings:save', (_e, partial: Partial<AppSettings>) => {
    const updated = db.saveSettings(partial);
    if (partial.hotkey) hotkeys.register(updated.hotkey);
    if (typeof partial.launchAtStartup === 'boolean') setWindowsStartup(updated.launchAtStartup);
    windows.hub.webContents.send('settings:changed', updated);
    windows.status.webContents.send('settings:changed', updated);
    windows.scratchpad.webContents.send('settings:changed', updated);
    return updated;
  });

  ipcMain.handle('stats:get', () => db.getStats());
  ipcMain.handle('dictations:list', (_e, search?: string) => db.listDictations(search || ''));
  ipcMain.handle('dictations:delete', (_e, id: number) => {
    db.deleteDictation(id);
    return { ok: true };
  });

  ipcMain.handle('dictionary:list', () => db.listDictionary());
  ipcMain.handle('dictionary:add', (_e, spoken: string, replacement: string) =>
    db.addDictionaryTerm(spoken, replacement),
  );
  ipcMain.handle('dictionary:delete', (_e, id: number) => {
    db.deleteDictionaryTerm(id);
    return { ok: true };
  });

  ipcMain.handle('snippets:list', () => db.listSnippets());
  ipcMain.handle('snippets:add', (_e, trigger: string, content: string) =>
    db.addSnippet(trigger, content),
  );
  ipcMain.handle('snippets:delete', (_e, id: number) => {
    db.deleteSnippet(id);
    return { ok: true };
  });

  ipcMain.handle('notes:list', () => db.listNotes());
  ipcMain.handle('notes:save', (_e, title: string, content: string, id?: number) =>
    db.saveNote(title, content, id),
  );
  ipcMain.handle('notes:delete', (_e, id: number) => {
    db.deleteNote(id);
    return { ok: true };
  });

  ipcMain.handle('clipboard:copy', (_e, text: string) => {
    clipboard.writeText(text);
    return { ok: true };
  });

  ipcMain.handle('window:openScratchpad', () => {
    windows.scratchpad.show();
    windows.scratchpad.focus();
  });

  ipcMain.handle('window:openHub', () => {
    windows.hub.show();
    windows.hub.focus();
  });

  ipcMain.handle('dictation:toggle', () => {
    ctx.toggleDictation();
    return { ok: true };
  });

  ipcMain.handle('pill:setLevel', (_e, level: number) => {
    windows.status.webContents.send('pill:level', level);
  });

  ipcMain.handle('pill:setIgnoreMouse', (_e, ignore: boolean) => {
    windows.status.setIgnoreMouseEvents(ignore, { forward: true });
  });

  ipcMain.handle('pill:hide', () => {
    windows.status.hide();
  });

  ipcMain.handle('whisper:status', () => whisper.getStatus());

  ipcMain.handle('whisper:transcribeAndInsert', async (_e, payload: PipelineInput) => {
    try {
      const result = await runDictationPipeline(db, whisper, payload, (message) =>
        broadcastPill({ status: 'transcribing', message }),
      );
      if (result.empty || !result.record) {
        broadcastPill({ status: 'idle', message: 'Nenhuma fala detectada' });
        return { empty: true };
      }
      windows.hub.webContents.send('dictations:updated', result.record);
      const settings = db.getSettings();
      if (getLastMode() === 'handsfree' && settings.openHistoryAfterHandsFree) {
        windows.hub.webContents.send('hub:navigate', 'home');
        if (windows.hub.isMinimized()) windows.hub.restore();
        windows.hub.show();
        windows.hub.focus();
      }
      broadcastPill({ status: 'success', lastText: result.record.polishedText });
      setTimeout(() => broadcastPill({ status: 'idle' }), 1600);
      return { record: result.record };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro na transcrição';
      broadcastPill({ status: 'error', message });
      setTimeout(() => broadcastPill({ status: 'idle' }), 2800);
      return { error: message };
    }
  });
}
