import { build } from 'esbuild';
import fs from 'fs';

fs.mkdirSync('dist-electron', { recursive: true });

await build({
  entryPoints: ['electron/main.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  outfile: 'dist-electron/main.cjs',
  external: ['electron', 'node:sqlite', 'uiohook-napi', '@huggingface/transformers'],
});

await build({
  entryPoints: ['electron/preload.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  outfile: 'dist-electron/preload.cjs',
  external: ['electron'],
});

console.log('Electron main + preload built cleanly.');
