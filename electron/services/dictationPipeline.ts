import type { WhisperDatabase } from './database';
import type { LocalWhisperEngine } from './whisperEngine';
import { preprocessAudioForWhisper } from './whisperEngine';
import { computeWordStats, polishTranscript } from './polisher';
import { rewriteWithLocalOllama } from './llmRewriter';
import { transcribeWithCloud } from './cloudTranscriber';
import { injectTextAtCursor } from './pasteInjector';
import type { DictationRecord } from '../types';

export interface PipelineInput {
  samples: number[];
  durationMs: number;
  targetApp?: string;
  skipPaste?: boolean;
}

export async function runDictationPipeline(
  db: WhisperDatabase,
  whisper: LocalWhisperEngine,
  payload: PipelineInput,
  onStage: (msg: string) => void,
): Promise<{ record?: DictationRecord; empty?: boolean }> {
  const settings = db.getSettings();
  const useCloud =
    (settings.engineMode === 'groq' && settings.groqApiKey.trim().length > 8) ||
    (settings.engineMode === 'gemini' && settings.geminiApiKey.trim().length > 8);

  onStage(useCloud ? 'Transcrevendo rápido...' : 'Transcrevendo localmente...');

  const float32 = new Float32Array(payload.samples);
  const cleanedAudio = settings.noiseFilter ? preprocessAudioForWhisper(float32) : float32;
  if (cleanedAudio.length < 1600) return { empty: true };

  const dictionary = db.listDictionary();
  const snippets = db.listSnippets();
  let rawText = '';
  let polishedText = '';

  if (useCloud) {
    const res = await transcribeWithCloud(cleanedAudio, {
      provider: settings.engineMode as 'groq' | 'gemini',
      apiKey: settings.engineMode === 'groq' ? settings.groqApiKey.trim() : settings.geminiApiKey.trim(),
      language: settings.language,
      style: settings.style,
      dictionary,
    });
    rawText = res.rawText;
    polishedText = polishTranscript(res.polishedText, {
      style: settings.style,
      removeFillers: false,
      dictionary,
      snippets,
    });
  } else {
    rawText = await whisper.transcribe(cleanedAudio, {
      model: settings.model,
      language: settings.language,
    });
    if (rawText) {
      polishedText = polishTranscript(rawText, {
        style: settings.style,
        removeFillers: settings.removeFillers,
        dictionary,
        snippets,
      });
      if (settings.ollamaModel?.trim()) {
        const rewritten = await rewriteWithLocalOllama(polishedText, {
          ollamaModel: settings.ollamaModel,
          style: settings.style,
          language: settings.language,
        });
        if (rewritten) polishedText = rewritten;
      }
    }
  }

  if (!rawText || !polishedText) return { empty: true };

  const { wordCount, wpm } = computeWordStats(polishedText, payload.durationMs);
  const record = db.addDictation({
    rawText,
    polishedText,
    language: settings.language,
    style: settings.style,
    durationMs: payload.durationMs,
    wordCount,
    wpm,
    targetApp: payload.targetApp || 'Desktop',
  });

  if (!payload.skipPaste) {
    await injectTextAtCursor(polishedText, {
      autoPaste: settings.autoPaste,
      restoreClipboard: settings.restoreClipboard,
    });
  }

  return { record };
}
