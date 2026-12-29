import path from 'path';
import fs from 'fs';
import type { WhisperModelId } from '../types';

export interface WhisperProgressEvent {
  status: string;
  file?: string;
  progress?: number;
}

type TranscriberFn = (
  audio: Float32Array,
  options?: Record<string, unknown>,
) => Promise<{ text?: string } | Array<{ text?: string }>>;

export function preprocessAudioForWhisper(raw: Float32Array): Float32Array {
  if (raw.length < 1600) return new Float32Array(0);

  // Trim dead silence at start/end and normalize peak amplitude to prevent hallucinations
  let peak = 0;
  for (let i = 0; i < raw.length; i++) {
    const a = Math.abs(raw[i]);
    if (a > peak) peak = a;
  }
  if (peak < 0.004) return new Float32Array(0);

  const threshold = Math.max(0.008, peak * 0.04);
  let start = 0;
  let end = raw.length - 1;
  while (start < raw.length && Math.abs(raw[start]) < threshold) start++;
  while (end > start && Math.abs(raw[end]) < threshold) end--;

  // Keep 200ms padding (3200 samples at 16kHz) around speech
  start = Math.max(0, start - 3200);
  end = Math.min(raw.length - 1, end + 3200);
  if (end - start < 1600) return new Float32Array(0);

  const gain = Math.min(4.0, 0.85 / peak);
  const out = new Float32Array(end - start + 1);
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.max(-1, Math.min(1, raw[start + i] * gain));
  }
  return out;
}

export class LocalWhisperEngine {
  private cacheDir: string;
  private loadedModel: WhisperModelId | null = null;
  private pipelinePromise: Promise<TranscriberFn> | null = null;
  private onProgress?: (evt: WhisperProgressEvent) => void;

  constructor(userDataDir: string, onProgress?: (evt: WhisperProgressEvent) => void) {
    this.cacheDir = path.join(userDataDir, 'models');
    fs.mkdirSync(this.cacheDir, { recursive: true });
    this.onProgress = onProgress;
  }

  async ensureLoaded(modelId: WhisperModelId): Promise<TranscriberFn> {
    if (this.pipelinePromise && this.loadedModel === modelId) {
      return this.pipelinePromise;
    }

    this.loadedModel = modelId;
    this.pipelinePromise = (async () => {
      const transformers = await import('@huggingface/transformers');
      transformers.env.cacheDir = this.cacheDir;
      transformers.env.allowRemoteModels = true;
      transformers.env.allowLocalModels = true;

      const pipe = await transformers.pipeline('automatic-speech-recognition', modelId, {
        dtype: 'q8',
        device: 'cpu',
        progress_callback: (info: Record<string, unknown>) => {
          this.onProgress?.({
            status: String(info.status || 'loading'),
            file: info.file ? String(info.file) : undefined,
            progress: typeof info.progress === 'number' ? Math.round(info.progress) : undefined,
          });
        },
      });
      return pipe as unknown as TranscriberFn;
    })();

    try {
      return await this.pipelinePromise;
    } catch (err) {
      this.pipelinePromise = null;
      this.loadedModel = null;
      throw err;
    }
  }

  async transcribe(
    audioFloat32: Float32Array,
    options: { model: WhisperModelId; language: 'pt' | 'en' | 'auto' },
  ): Promise<string> {
    const cleaned = preprocessAudioForWhisper(audioFloat32);
    if (cleaned.length < 1600) return '';

    const transcriber = await this.ensureLoaded(options.model);
    const callOpts: Record<string, unknown> = {
      chunk_length_s: 30,
      stride_length_s: 5,
      task: 'transcribe',
      temperature: 0,
      no_repeat_ngram_size: 3,
      condition_on_previous_text: false,
    };
    if (options.language !== 'auto') {
      callOpts.language = options.language === 'pt' ? 'portuguese' : 'english';
    }
    const result = await transcriber(cleaned, callOpts);
    const text = Array.isArray(result) ? result.map((r) => r.text || '').join(' ') : result.text || '';
    return text.trim();
  }

  getStatus(): { loadedModel: WhisperModelId | null; cacheDir: string } {
    return { loadedModel: this.loadedModel, cacheDir: this.cacheDir };
  }
}
