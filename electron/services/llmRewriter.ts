import type { StylePreset } from '../types';

export interface RewriteOptions {
  ollamaModel?: string;
  style: StylePreset;
  language: 'pt' | 'en' | 'auto';
}

const STYLE_INSTRUCTIONS: Record<StylePreset, string> = {
  natural: 'Reescreva de forma natural, clara e bem pontuada, corrigindo erros de transcrição de voz sem mudar o sentido.',
  formal: 'Reescreva em tom formal e executivo, corrigindo erros de transcrição de voz e pontuação.',
  direto: 'Reescreva de forma curta, direta e objetiva, removendo rodeios e corrigindo erros de transcrição.',
  codigo: 'Corrija apenas erros óbvios mantendo termos técnicos, identificadores e comandos intactos.',
};

export async function rewriteWithLocalOllama(
  text: string,
  opts: RewriteOptions,
): Promise<string | null> {
  const model = opts.ollamaModel?.trim();
  if (!model || !text.trim()) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const prompt = [
      'Você é um editor de ditado por voz. Retorne APENAS o texto final corrigido, sem explicações nem aspas.',
      STYLE_INSTRUCTIONS[opts.style],
      `Idioma principal: ${opts.language === 'en' ? 'Inglês' : 'Português do Brasil'}.`,
      `Texto ditado: ${text}`,
    ].join('\n');

    const res = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ model, prompt, stream: false, options: { temperature: 0.1 } }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { response?: string };
    const cleaned = (data.response || '').trim().replace(/^["']|["']$/g, '');
    return cleaned.length > 0 ? cleaned : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
