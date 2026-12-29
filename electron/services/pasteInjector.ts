import { clipboard } from 'electron';
import { execFile } from 'child_process';

const PASTE_PS_SCRIPT = `
Add-Type -AssemblyName System.Windows.Forms
Start-Sleep -Milliseconds 60
[System.Windows.Forms.SendKeys]::SendWait('^v')
`;

export async function injectTextAtCursor(
  text: string,
  options: { autoPaste: boolean; restoreClipboard: boolean },
): Promise<{ pasted: boolean; error?: string }> {
  const previousClipboard = options.restoreClipboard ? clipboard.readText() : '';
  clipboard.writeText(text);

  if (!options.autoPaste) {
    return { pasted: false };
  }

  return new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', PASTE_PS_SCRIPT],
      { timeout: 3000 },
      (err) => {
        if (options.restoreClipboard) {
          setTimeout(() => clipboard.writeText(previousClipboard), 350);
        }
        if (err) {
          resolve({ pasted: false, error: err.message });
        } else {
          resolve({ pasted: true });
        }
      },
    );
  });
}
