import type { Priority, Todo } from '../types/models';
import { getDb } from './client';

interface TodoRow {
  id: string;
  text: string;
  done: number;
  priority: number;
  due_date: string | null;
  created_at: number;
  updated_at: number;
  completed_at: number | null;
}

// Stored as numbers so the database can sort by priority.
const PRIORITY_TO_DB: Record<Priority, number> = { normal: 1, high: 2, urgent: 3 };
const PRIORITY_FROM_DB: Record<number, Priority> = { 1: 'normal', 2: 'high', 3: 'urgent' };

function fromRow(row: TodoRow): Todo {
  return {
    id: row.id,
    text: row.text,
    done: row.done === 1,
    priority: PRIORITY_FROM_DB[row.priority] ?? 'normal',
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  };
}

export async function listTodos(): Promise<Todo[]> {
  const db = await getDb();
  const rows = await db.select<TodoRow>('SELECT * FROM todos ORDER BY created_at');
  return rows.map(fromRow);
}

export async function insertTodo(todo: Todo): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO todos (id, text, done, priority, due_date, created_at, updated_at, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      todo.id,
      todo.text,
      todo.done ? 1 : 0,
      PRIORITY_TO_DB[todo.priority],
      todo.dueDate,
      todo.createdAt,
      todo.updatedAt,
      todo.completedAt,
    ],
  );
}

export async function updateTodo(todo: Todo): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE todos
     SET text = ?, done = ?, priority = ?, due_date = ?, updated_at = ?, completed_at = ?
     WHERE id = ?`,
    [
      todo.text,
      todo.done ? 1 : 0,
      PRIORITY_TO_DB[todo.priority],
      todo.dueDate,
      todo.updatedAt,
      todo.completedAt,
      todo.id,
    ],
  );
}

export async function deleteTodo(id: string): Promise<void> {
  const db = await getDb();
  await db.execute('DELETE FROM todos WHERE id = ?', [id]);
}
