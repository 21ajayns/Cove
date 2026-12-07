import * as repo from '../db/notes';
import type { Note } from '../types/models';
import { newId } from '../utils/id';

/** The note being written. `id` is null for a note that has not been saved yet. */
export interface Draft {
  id: string | null;
  title: string;
  body: string;
}

class NoteStore {
  all = $state<Note[]>([]);
  status = $state<'loading' | 'ready' | 'error'>('loading');
  error = $state<string | null>(null);

  /** Which page of the Notes screen is showing. It lives here so switching screens keeps your place and your draft. */
  mode = $state<'list' | 'read' | 'edit'>('list');
  openId = $state<string | null>(null);
  draft = $state<Draft | null>(null);

  /** Most recently edited first. */
  list = $derived([...this.all].sort((a, b) => b.updatedAt - a.updatedAt));
  current = $derived(this.all.find((n) => n.id === this.openId) ?? null);

  async load(): Promise<void> {
    try {
      this.all = await repo.listNotes();
      this.status = 'ready';
    } catch (error) {
      this.status = 'error';
      this.fail(error);
    }
  }

  open(note: Note): void {
    this.openId = note.id;
    this.mode = 'read';
  }

  showList(): void {
    this.mode = 'list';
    this.openId = null;
    this.draft = null;
  }

  /**
   * The phone's back button: one page back. A draft is saved first, so going back never throws
   * away what you typed (the Cancel button is how you throw it away).
   */
  async goBack(): Promise<void> {
    if (this.mode === 'edit') await this.save();
    else if (this.mode === 'read') this.showList();
  }

  startNew(): void {
    this.draft = { id: null, title: '', body: '' };
    this.mode = 'edit';
  }

  startEdit(): void {
    const note = this.current;
    if (!note) return;
    this.draft = { id: note.id, title: note.title, body: note.body };
    this.mode = 'edit';
  }

  cancelEdit(): void {
    this.draft = null;
    this.mode = this.current ? 'read' : 'list';
  }

  /** Saves the draft. If saving fails, the draft is kept so nothing you typed is lost. */
  async save(): Promise<void> {
    const draft = this.draft;
    if (!draft) return;
    const title = draft.title.trim();
    const body = draft.body;
    const now = Date.now();

    try {
      if (draft.id === null) {
        // A new note with nothing in it is not worth keeping.
        if (!title && !body.trim()) {
          this.showList();
          return;
        }
        const note: Note = { id: newId(), title, body, createdAt: now, updatedAt: now };
        await repo.insertNote(note);
        this.all.push(note);
        this.openId = note.id;
      } else {
        const note = this.all.find((n) => n.id === draft.id);
        if (!note) {
          this.showList();
          return;
        }
        if (title !== note.title || body !== note.body) {
          const next: Note = { ...$state.snapshot(note), title, body, updatedAt: now };
          await repo.updateNote(next);
          Object.assign(note, next);
        }
      }
      this.draft = null;
      this.mode = 'read';
    } catch (error) {
      this.fail(error);
    }
  }

  async remove(note: Note): Promise<void> {
    try {
      await repo.deleteNote(note.id);
      this.all = this.all.filter((n) => n.id !== note.id);
      this.showList();
    } catch (error) {
      this.fail(error);
    }
  }

  dismissError(): void {
    this.error = null;
  }

  private fail(error: unknown): void {
    console.error(error);
    this.error = error instanceof Error ? error.message : String(error);
  }
}

export const notes = new NoteStore();
