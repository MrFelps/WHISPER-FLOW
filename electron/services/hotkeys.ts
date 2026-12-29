import { globalShortcut } from 'electron';

export interface HotkeyCallbacks {
  onToggleDictation: () => void;
  onPushStart: () => void;
  onPushStop: () => void;
}

export class HotkeyManager {
  private currentShortcut = 'Ctrl+Alt+Space';
  private callbacks: HotkeyCallbacks;
  private uiohookActive = false;
  private pttPressed = false;
  private stopHookFn: (() => void) | null = null;

  constructor(callbacks: HotkeyCallbacks) {
    this.callbacks = callbacks;
  }

  register(shortcut: string): { registered: boolean; pttEnabled: boolean } {
    globalShortcut.unregisterAll();
    this.currentShortcut = shortcut || 'Ctrl+Alt+Space';
    let registered = false;
    try {
      registered = globalShortcut.register(this.currentShortcut, () => {
        this.callbacks.onToggleDictation();
      });
    } catch {
      registered = false;
    }
    this.startPushToTalkHook();
    return { registered, pttEnabled: this.uiohookActive };
  }

  private startPushToTalkHook(): void {
    if (this.uiohookActive) return;
    try {
      // Push-to-Talk global via Caps Lock (segurar, falar, soltar)
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { uIOhook, UiohookKey } = require('uiohook-napi');
      const PTT_KEY = UiohookKey.CapsLock;

      uIOhook.on('keydown', (e: { keycode: number }) => {
        if (e.keycode === PTT_KEY && !this.pttPressed) {
          this.pttPressed = true;
          this.callbacks.onPushStart();
        }
      });

      uIOhook.on('keyup', (e: { keycode: number }) => {
        if (e.keycode === PTT_KEY && this.pttPressed) {
          this.pttPressed = false;
          this.callbacks.onPushStop();
        }
      });

      uIOhook.start();
      this.uiohookActive = true;
      this.stopHookFn = () => {
        try {
          uIOhook.stop();
        } catch {
          // ignore on shutdown
        }
      };
    } catch {
      this.uiohookActive = false;
    }
  }

  dispose(): void {
    globalShortcut.unregisterAll();
    this.stopHookFn?.();
    this.uiohookActive = false;
  }
}
