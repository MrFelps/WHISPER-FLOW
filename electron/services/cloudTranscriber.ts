import type { DictionaryTerm, StylePreset } from '../types';
import { encodeWav16k } from './audioEncoder';

export interface CloudTranscribeOptions {
  provider: 'groq' | 'gemini';
  apiKey: string;
  language: 'pt' | 'en' | 'auto';
  style: StylePreset;
  dictionary: DictionaryTerm[];
}

const STYLE_PROMPT: Record<StylePreset, string> = {
  natural: 'Escreva em português natural, claro e bem pontuado, corrigindo palavras mal captadas pelo microfone mantendo a intenção exata do falante.',
  formal: 'Escreva em tom formal, executivo e bem pontuado, corrigindo erros de captação sem alterar o sentido.',
  direto: 'Escreva de forma objetiva e direta, removendo rodeios e vícios de linguagem.',
  codigo: 'Preserve termos técnicos, comandos e identificadores exatos sem forçar pontuação final.',
};

function buildDictionaryHint(dict: DictionaryTerm[]): string {
  if (!dict.length) return '';
  const pairs = dict.slice(0, 30).map((d) => `"${d.spoken}" -> "${d.replacement}"`).join('; ');
  return ` Use este dicionário de termos preferidos: ${pairs}.`;
}

async function transcribeWithGroq(
  wav: Buffer,
  opts: CloudTranscribeOptions,
): Promise<{ rawText: string; polishedText: string }> {
  const form = new FormData();
  form.append('file', new Blob([new Uint8Array(wav)], { type: 'audio/wav' }), 'dictation.wav');
  form.append('model', 'whisper-large-v3-turbo');
  form.append('response_format', 'json');
  form.append('temperature', '0');
  if (opts.language !== 'auto') form.append('language', opts.language);

  const sttRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${opts.apiKey}` },
    body: form,
  });
  if (!sttRes.ok) {
    throw new Error(`Groq STT falhou (${sttRes.status}): ${(await sttRes.text()).slice(0, 120)}`);
  }
  const sttJson = (await sttRes.json()) as { text?: string };
  const rawText = (sttJson.text || '').trim();
  if (!rawText) return { rawText: '', polishedText: '' };

  // Stage 2: fast semantic rewrite via Llama 3.3 70B on Groq (~300ms)
  const chatRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${opts.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1,
      messages: [
        {
          role: 'system',
          content: `Você é um editor de ditado por voz. Retorne APENAS o texto final pronto para colar, sem aspas nem comentários. ${STYLE_PROMPT[opts.style]}${buildDictionaryHint(opts.dictionary)}`,
        },
        { role: 'user', content: rawText },
      ],
    }),
  });

  if (!chatRes.ok) return { rawText, polishedText: rawText };
  const chatJson = (await chatRes.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const polished = (chatJson.choices?.[0]?.message?.content || rawText).trim().replace(/^["']|["']$/g, '');
  return { rawText, polishedText: polished || rawText };
}

async function transcribeWithGemini(
  wav: Buffer,
  opts: CloudTranscribeOptions,
): Promise<{ rawText: string; polishedText: string }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(opts.apiKey)}`;
  const langLabel = opts.language === 'en' ? 'Inglês' : opts.language === 'pt' ? 'Português do Brasil' : 'o mesmo idioma falado';
  const instruction = [
    `Transcreva o áudio em ${langLabel}, mesmo que esteja baixo ou com ruído de fundo.`,
    STYLE_PROMPT[opts.style],
    buildDictionaryHint(opts.dictionary),
    'Retorne APENAS o texto final limpo pronto para ser digitado, sem prefixos, sem aspas e sem explicações. Se não houver fala humana, retorne vazio.',
  ].join(' ');

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: instruction },
            { inlineData: { mimeType: 'audio/wav', data: wav.toString('base64') } },
          ],
        },
      ],
      generationConfig: { temperature: 0.1 },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini falhou (${res.status}): ${(await res.text()).slice(0, 120)}`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = (data.candidates?.[0]?.content?.parts?.[0]?.text || '').trim().replace(/^["']|["']$/g, '');
  return { rawText: text, polishedText: text };
}

export async function transcribeWithCloud(
  samples: Float32Array,
  opts: CloudTranscribeOptions,
): Promise<{ rawText: string; polishedText: string }> {
  const wav = encodeWav16k(samples, 16000);
  if (opts.provider === 'gemini') {
    return transcribeWithGemini(wav, opts);
  }
  return transcribeWithGroq(wav, opts);
}
