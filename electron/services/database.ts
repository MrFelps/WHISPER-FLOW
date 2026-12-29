import { DatabaseSync } from 'node:sqlite';
import { DB_SCHEMA_SQL, DEFAULT_SETTINGS } from './dbSchema';
import type {
  AppSettings,
  DashboardStats,
  DictationRecord,
  DictionaryTerm,
  NoteItem,
  SnippetItem,
} from '../types';

export { DEFAULT_SETTINGS };

export class WhisperDatabase {
  private db: DatabaseSync;

  constructor(dbPath: string) {
    this.db = new DatabaseSync(dbPath);
    this.db.exec(DB_SCHEMA_SQL);
  }

  getSettings(): AppSettings {
    const rows = this.db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
    const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      try {
        merged[row.key] = JSON.parse(row.value);
      } catch {
        merged[row.key] = row.value;
      }
    }
    return merged as unknown as AppSettings;
  }

  saveSettings(partial: Partial<AppSettings>): AppSettings {
    const stmt = this.db.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    );
    for (const [k, v] of Object.entries(partial)) {
      if (v !== undefined) stmt.run(k, JSON.stringify(v));
    }
    return this.getSettings();
  }

  listDictations(search = '', limit = 100): DictationRecord[] {
    const query = search.trim()
      ? 'SELECT * FROM dictations WHERE polished_text LIKE ? OR raw_text LIKE ? ORDER BY id DESC LIMIT ?'
      : 'SELECT * FROM dictations ORDER BY id DESC LIMIT ?';
    const rows = (
      search.trim()
        ? this.db.prepare(query).all(`%${search.trim()}%`, `%${search.trim()}%`, limit)
        : this.db.prepare(query).all(limit)
    ) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: Number(r.id),
      rawText: String(r.raw_text),
      polishedText: String(r.polished_text),
      language: String(r.language),
      style: String(r.style) as DictationRecord['style'],
      durationMs: Number(r.duration_ms),
      wordCount: Number(r.word_count),
      wpm: Number(r.wpm),
      targetApp: String(r.target_app),
      createdAt: String(r.created_at),
    }));
  }

  addDictation(entry: Omit<DictationRecord, 'id' | 'createdAt'>): DictationRecord {
    const createdAt = new Date().toISOString();
    const res = this.db
      .prepare(
        `INSERT INTO dictations (raw_text, polished_text, language, style, duration_ms, word_count, wpm, target_app, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        entry.rawText,
        entry.polishedText,
        entry.language,
        entry.style,
        entry.durationMs,
        entry.wordCount,
        entry.wpm,
        entry.targetApp,
        createdAt,
      );
    return { ...entry, id: Number(res.lastInsertRowid), createdAt };
  }

  deleteDictation(id: number): void {
    this.db.prepare('DELETE FROM dictations WHERE id = ?').run(id);
  }

  getStats(): DashboardStats {
    const row = this.db
      .prepare(
        'SELECT COUNT(*) as total, COALESCE(SUM(word_count), 0) as words, COALESCE(AVG(NULLIF(wpm, 0)), 0) as avgWpm FROM dictations',
      )
      .get() as { total: number; words: number; avgWpm: number };
    const totalWords = Number(row.words || 0);
    return {
      totalDictations: Number(row.total || 0),
      totalWords,
      averageWpm: Math.round(Number(row.avgWpm || 0)),
      minutesSaved: Math.max(0, Math.round(totalWords / 40 - totalWords / 145)),
    };
  }

  listDictionary(): DictionaryTerm[] {
    const rows = this.db.prepare('SELECT * FROM dictionary_terms ORDER BY id DESC').all() as Record<string, unknown>[];
    return rows.map((r) => ({
      id: Number(r.id),
      spoken: String(r.spoken),
      replacement: String(r.replacement),
      createdAt: String(r.created_at),
    }));
  }

  addDictionaryTerm(spoken: string, replacement: string): DictionaryTerm {
    const createdAt = new Date().toISOString();
    const res = this.db
      .prepare(
        'INSERT INTO dictionary_terms (spoken, replacement, created_at) VALUES (?, ?, ?) ON CONFLICT(spoken) DO UPDATE SET replacement = excluded.replacement',
      )
      .run(spoken.trim(), replacement.trim(), createdAt);
    return { id: Number(res.lastInsertRowid), spoken: spoken.trim(), replacement: replacement.trim(), createdAt };
  }

  deleteDictionaryTerm(id: number): void {
    this.db.prepare('DELETE FROM dictionary_terms WHERE id = ?').run(id);
  }

  listSnippets(): SnippetItem[] {
    const rows = this.db.prepare('SELECT * FROM snippets ORDER BY id DESC').all() as Record<string, unknown>[];
    return rows.map((r) => ({
      id: Number(r.id),
      trigger: String(r.trigger),
      content: String(r.content),
      createdAt: String(r.created_at),
    }));
  }

  addSnippet(trigger: string, content: string): SnippetItem {
    const createdAt = new Date().toISOString();
    const res = this.db
      .prepare(
        'INSERT INTO snippets (trigger, content, created_at) VALUES (?, ?, ?) ON CONFLICT(trigger) DO UPDATE SET content = excluded.content',
      )
      .run(trigger.trim(), content.trim(), createdAt);
    return { id: Number(res.lastInsertRowid), trigger: trigger.trim(), content: content.trim(), createdAt };
  }

  deleteSnippet(id: number): void {
    this.db.prepare('DELETE FROM snippets WHERE id = ?').run(id);
  }

  listNotes(): NoteItem[] {
    const rows = this.db.prepare('SELECT * FROM notes ORDER BY updated_at DESC').all() as Record<string, unknown>[];
    return rows.map((r) => ({
      id: Number(r.id),
      title: String(r.title),
      content: String(r.content),
      updatedAt: String(r.updated_at),
    }));
  }

  saveNote(title: string, content: string, id?: number): NoteItem {
    const updatedAt = new Date().toISOString();
    if (id) {
      this.db.prepare('UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ?').run(title, content, updatedAt, id);
      return { id, title, content, updatedAt };
    }
    const res = this.db.prepare('INSERT INTO notes (title, content, updated_at) VALUES (?, ?, ?)').run(title, content, updatedAt);
    return { id: Number(res.lastInsertRowid), title, content, updatedAt };
  }

  deleteNote(id: number): void {
    this.db.prepare('DELETE FROM notes WHERE id = ?').run(id);
  }

  close(): void {
    this.db.close();
  }
}
