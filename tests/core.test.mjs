import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import fs from 'fs';
import os from 'os';
import path from 'path';

// Bundle TS modules to temp ESM for native node:test execution
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-test-'));
const polisherOut = path.join(tmpDir, 'polisher.mjs');
const dbOut = path.join(tmpDir, 'database.mjs');

await build({
  entryPoints: ['electron/services/polisher.ts'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: polisherOut,
});

await build({
  entryPoints: ['electron/services/database.ts'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  external: ['node:sqlite'],
  outfile: dbOut,
});

const { polishTranscript, computeWordStats } = await import(`file://${polisherOut.replace(/\\/g, '/')}`);
const { WhisperDatabase } = await import(`file://${dbOut.replace(/\\/g, '/')}`);

test('polisher removes PT-BR filler words and capitalizes cleanly', () => {
  const out = polishTranscript('ééé tipo assim, vamos fechar o relatório hoje', {
    style: 'natural',
    removeFillers: true,
    dictionary: [],
    snippets: [],
  });
  assert.equal(out, 'Vamos fechar o relatório hoje');
});

test('polisher handles mid-sentence self-correction', () => {
  const out = polishTranscript('envia amanhã, na verdade sexta-feira', {
    style: 'formal',
    removeFillers: true,
    dictionary: [],
    snippets: [],
  });
  assert.equal(out, 'Envia sexta-feira.');
});

test('polisher applies personal dictionary and exact voice snippet', () => {
  const dict = [{ id: 1, spoken: 'frota cento e sessenta e dois', replacement: 'Frota 162', createdAt: '' }];
  const snippets = [{ id: 1, trigger: 'minha agenda', content: 'https://cal.local/reuniao', createdAt: '' }];

  assert.equal(
    polishTranscript('minha agenda.', { style: 'natural', removeFillers: true, dictionary: dict, snippets }),
    'https://cal.local/reuniao',
  );
  assert.equal(
    polishTranscript('relatório da frota cento e sessenta e dois pronto', {
      style: 'formal',
      removeFillers: true,
      dictionary: dict,
      snippets,
    }),
    'Relatório da Frota 162 pronto.',
  );
});

test('polisher respects codigo style without forcing capitalization or period', () => {
  const out = polishTranscript('npm run test', {
    style: 'codigo',
    removeFillers: false,
    dictionary: [],
    snippets: [],
  });
  assert.equal(out, 'npm run test');
});

test('computeWordStats calculates word count and bounded WPM', () => {
  const stats = computeWordStats('um dois três quatro cinco seis', 3000);
  assert.equal(stats.wordCount, 6);
  assert.equal(stats.wpm, 120);
});

test('WhisperDatabase persists dictations, dictionary, snippets, notes, and settings', () => {
  const dbPath = path.join(tmpDir, 'test.sqlite');
  const db = new WhisperDatabase(dbPath);

  const saved = db.addDictation({
    rawText: 'hum teste local',
    polishedText: 'Teste local.',
    language: 'pt',
    style: 'formal',
    durationMs: 2000,
    wordCount: 2,
    wpm: 60,
    targetApp: 'Desktop',
  });
  assert.equal(saved.id, 1);
  assert.equal(db.listDictations('Teste').length, 1);
  assert.equal(db.getStats().totalWords, 2);

  db.addDictionaryTerm('wispr', 'WHISPER FLOW');
  assert.equal(db.listDictionary()[0].replacement, 'WHISPER FLOW');

  db.addSnippet('assinatura', 'Atenciosamente, Equipe');
  assert.equal(db.listSnippets()[0].trigger, 'assinatura');

  const note = db.saveNote('Ideia', 'Conteúdo inicial');
  assert.equal(db.listNotes().length, 1);
  db.saveNote('Ideia Editada', 'Conteúdo atualizado', note.id);
  assert.equal(db.listNotes()[0].title, 'Ideia Editada');

  const updatedSettings = db.saveSettings({ theme: 'dark', language: 'en' });
  assert.equal(updatedSettings.theme, 'dark');
  assert.equal(updatedSettings.language, 'en');

  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('regression: floating status pill keeps html and window fully transparent', () => {
  const css = fs.readFileSync('src/styles/tokens.css', 'utf8');
  const pillTsx = fs.readFileSync('src/views/StatusPillView.tsx', 'utf8');
  const winTs = fs.readFileSync('electron/windows.ts', 'utf8');

  assert.match(css, /html\.status-transparent[\s\S]*background-color:\s*transparent\s*!important/);
  assert.match(pillTsx, /document\.documentElement\.classList\.add\('status-transparent'\)/);
  assert.match(winTs, /transparent:\s*true[\s\S]*backgroundColor:\s*'#00000000'/);
});

test('regression: CapsLock PTT, Ctrl+Alt+Space hands-free, top auto-sleep 10s, and background startup', () => {
  const hotkeysTs = fs.readFileSync('electron/services/hotkeys.ts', 'utf8');
  const pillTsx = fs.readFileSync('src/views/StatusPillView.tsx', 'utf8');
  const mainTs = fs.readFileSync('electron/main.ts', 'utf8');

  assert.match(hotkeysTs, /UiohookKey\.CapsLock/);
  assert.match(hotkeysTs, /Ctrl\+Alt\+Space/);
  assert.match(pillTsx, /IDLE_SLEEP_MS\s*=\s*10000/);
  assert.match(pillTsx, /translateY\(-36px\)/);
  assert.match(mainTs, /process\.argv\.includes\('--background'\)/);
});

test('audioEncoder produces valid 16kHz mono PCM WAV header and size', async () => {
  const wavModOut = path.join(os.tmpdir(), 'wf-wav-test.mjs');
  await build({
    entryPoints: ['electron/services/audioEncoder.ts'],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: wavModOut,
  });
  const { encodeWav16k } = await import(`file://${wavModOut.replace(/\\/g, '/')}`);
  const samples = new Float32Array(1600);
  samples[100] = 0.5;
  const wav = encodeWav16k(samples, 16000);
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.length, 44 + 1600 * 2);
  fs.rmSync(wavModOut, { force: true });
});

test('regression: startup uses native setLoginItemSettings and cleans legacy VBS', () => {
  const startupTs = fs.readFileSync('electron/services/startup.ts', 'utf8');
  assert.match(startupTs, /app\.setLoginItemSettings/);
  assert.match(startupTs, /unlinkSync\(LEGACY_VBS_PATH\)/);
  assert.doesNotMatch(startupTs, /WshShell\.CurrentDirectory/);
});

test('regression: packaged app bundles real .ico in extraResources for Windows System Tray', () => {
  const ico = fs.readFileSync('public/whisper-flow-icon.ico');
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const extras = JSON.stringify(pkg.build?.extraResources || []);
  assert.match(extras, /whisper-flow-icon\.ico/);
  const winTs = fs.readFileSync('electron/windows.ts', 'utf8');
  assert.match(winTs, /process\.resourcesPath/);
});

test('regression: status pill uses click-through around tight bounds and includes close X button', () => {
  const winTs = fs.readFileSync('electron/windows.ts', 'utf8');
  const ipcTs = fs.readFileSync('electron/ipcHandlers.ts', 'utf8');
  const pillTsx = fs.readFileSync('src/views/StatusPillView.tsx', 'utf8');
  assert.match(winTs, /setIgnoreMouseEvents\(true,\s*\{\s*forward:\s*true\s*\}\)/);
  assert.match(ipcTs, /'pill:hide'/);
  assert.match(pillTsx, /aria-label="Fechar pílula"/);
  assert.match(pillTsx, /setPillIgnoreMouse\?\.\(false\)/);
  assert.match(pillTsx, /setPillIgnoreMouse\?\.\(true\)/);
});
