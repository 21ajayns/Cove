import * as repo from '../db/todos';
import type { Priority, Todo } from '../types/models';
import { startOfDateKey } from '../utils/dates';
import { newId } from '../utils/id';
import { clock } from './clock.svelte';

const PRIORITY_RANK: Record<Priority, number> = { urgent: 0, high: 1, normal: 2 };

/** True for an open task whose due date has passed. */
export function isOverdue(todo: Todo): boolean {
  return !todo.done && todo.dueDate !== null && todo.dueDate < clock.today;
}

class TodoStore {
  all = $state<Todo[]>([]);
  status = $state<'loading' | 'ready' | 'error'>('loading');
  error = $state<string | null>(null);

  /**
   * The list on screen: every open task, whatever its due date (the date is only a label),
   * followed by tasks completed today.
   * Open tasks are ordered overdue first, then by priority, then oldest first.
   */
  today = $derived.by(() => {
    const dayStart = startOfDateKey(clock.today);

    const open = this.all
      .filter((t) => !t.done)
      .sort(
        (a, b) =>
          Number(isOverdue(b)) - Number(isOverdue(a)) ||
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          a.createdAt - b.createdAt,
      );

    const completed = this.all
      .filter((t) => t.done && (t.completedAt ?? 0) >= dayStart)
      .sort((a, b) => (a.completedAt ?? 0) - (b.completedAt ?? 0));

    return [...open, ...completed];
  });

  completedToday = $derived(this.today.filter((t) => t.done).length);

  async load(): Promise<void> {
    try {
      this.all = await repo.listTodos();
      this.status = 'ready';
    } catch (error) {
      this.status = 'error';
      this.fail(error);
    }
  }

  /** New tasks are Normal with no due date unless the add sheet (phone) says otherwise. */
  async add(
    text: string,
    options: { priority?: Priority; dueDate?: string | null } = {},
  ): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed) return;

    const now = Date.now();
    const todo: Todo = {
      id: newId(),
      text: trimmed,
      done: false,
      priority: options.priority ?? 'normal',
      dueDate: options.dueDate ?? null,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    try {
      await repo.insertTodo(todo);
      this.all.push(todo);
    } catch (error) {
      this.fail(error);
    }
  }

  toggle(todo: Todo): Promise<void> {
    const done = !todo.done;
    return this.update(todo, { done, completedAt: done ? Date.now() : null });
  }

  rename(todo: Todo, text: string): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed || trimmed === todo.text) return Promise.resolve();
    return this.update(todo, { text: trimmed });
  }

  setPriority(todo: Todo, priority: Priority): Promise<void> {
    if (priority === todo.priority) return Promise.resolve();
    return this.update(todo, { priority });
  }

  setDueDate(todo: Todo, dueDate: string | null): Promise<void> {
    if (dueDate === todo.dueDate) return Promise.resolve();
    return this.update(todo, { dueDate });
  }

  async remove(todo: Todo): Promise<void> {
    try {
      await repo.deleteTodo(todo.id);
      this.all = this.all.filter((t) => t.id !== todo.id);
    } catch (error) {
      this.fail(error);
    }
  }

  dismissError(): void {
    this.error = null;
  }

  /** Saves first, then updates the screen — so what you see is always what's stored. */
  private async update(todo: Todo, changes: Partial<Todo>): Promise<void> {
    const next: Todo = { ...$state.snapshot(todo), ...changes, updatedAt: Date.now() };
    try {
      await repo.updateTodo(next);
      Object.assign(todo, next);
    } catch (error) {
      this.fail(error);
    }
  }

  private fail(error: unknown): void {
    console.error(error);
    this.error = error instanceof Error ? error.message : String(error);
  }
}

export const todos = new TodoStore();
