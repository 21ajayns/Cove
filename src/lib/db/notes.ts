import type { Note } from '../types/models';
import { getDb } from './client';

interface NoteRow {
  id: string;
  title: string;
  body: string;
  created_at: number;
  updated_at: number;
}

function fromRow(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listNotes(): Promise<Note[]> {
  const db = await getDb();
  const rows = await db.select<NoteRow>('SELECT * FROM notes ORDER BY updated_at DESC');
  return rows.map(fromRow);
}

export async function insertNote(note: Note): Promise<void> {
  const db = await getDb();
  await db.execute(
    'INSERT INTO notes (id, title, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
    [note.id, note.title, note.body, note.createdAt, note.updatedAt],
  );
}

export async function updateNote(note: Note): Promise<void> {
  const db = await getDb();
  await db.execute('UPDATE notes SET title = ?, body = ?, updated_at = ? WHERE id = ?', [
    note.title,
    note.body,
    note.updatedAt,
    note.id,
  ]);
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDb();
  await db.execute('DELETE FROM notes WHERE id = ?', [id]);
}
