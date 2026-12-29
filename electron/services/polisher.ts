import type { DictionaryTerm, SnippetItem, StylePreset } from '../types';

export interface PolishOptions {
  style: StylePreset;
  removeFillers: boolean;
  dictionary: DictionaryTerm[];
  snippets: SnippetItem[];
}

const FILLER_PATTERNS: RegExp[] = [
  /(?<=^|[\s,])(?:tipo assim|então né|éé+|hã+|hum+|aham|uh+|um+)(?=$|[\s,;.!?])[,\s]*/giu,
  /(?<=^|[\s,])(?:you know|like,\s+|basically,\s+)(?=$|[\s,;.!?])/giu,
];

const SELF_CORRECTION_MARKERS = /(?:,\s*|\s+)(?:quer dizer|na verdade|digo|correção|actually|i mean),?\s+/iu;

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function polishTranscript(raw: string, opts: PolishOptions): string {
  let text = raw.replace(/\s+/g, ' ').trim();
  if (!text) return '';

  // 1. Check exact voice snippet trigger first
  const lower = text.toLowerCase().replace(/[.!?]+$/, '').trim();
  for (const sn of opts.snippets) {
    if (lower === sn.trigger.toLowerCase().trim()) {
      return sn.content;
    }
  }

  // 2. Remove spoken filler words when enabled
  if (opts.removeFillers) {
    for (const pattern of FILLER_PATTERNS) {
      text = text.replace(pattern, ' ');
    }
  }

  // 3. Handle simple mid-sentence self-corrections ("envia amanhã, na verdade sexta" -> "envia sexta")
  if (SELF_CORRECTION_MARKERS.test(text)) {
    const parts = text.split(SELF_CORRECTION_MARKERS);
    if (parts.length === 2 && parts[1].trim().length > 2) {
      const beforeWords = parts[0].trim().split(' ');
      const keptPrefix = beforeWords.length >= 2 ? beforeWords.slice(0, -1).join(' ') + ' ' : '';
      text = `${keptPrefix}${parts[1].trim()}`;
    }
  }

  // 4. Inline snippet expansion + personal dictionary replacements
  for (const sn of opts.snippets) {
    const re = new RegExp(`\\b${escapeRegex(sn.trigger)}\\b`, 'gi');
    text = text.replace(re, sn.content);
  }
  for (const term of opts.dictionary) {
    if (!term.spoken.trim()) continue;
    const re = new RegExp(`\\b${escapeRegex(term.spoken.trim())}\\b`, 'gi');
    text = text.replace(re, term.replacement);
  }

  // 5. Normalize spacing and punctuation
  text = text
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,.;:!?])([^\s\d])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';

  // 6. Apply Style Preset
  if (opts.style === 'codigo') {
    return text;
  }

  text = text.charAt(0).toUpperCase() + text.slice(1);

  if (opts.style === 'direto') {
    text = text.replace(/\b(?:por favor|se possível|eu acho que|talvez)\b,?\s*/gi, '').trim();
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }

  if (opts.style === 'formal' && !/[.!?]$/.test(text)) {
    text += '.';
  }

  return text;
}

export function computeWordStats(text: string, durationMs: number): { wordCount: number; wpm: number } {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const minutes = Math.max(durationMs / 60000, 1 / 60);
  const wpm = words > 0 ? Math.min(350, Math.round(words / minutes)) : 0;
  return { wordCount: words, wpm };
}
