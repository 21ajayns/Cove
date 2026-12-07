/** The two screens of the app. */
export type Screen = 'todos' | 'notes';

export type Priority = 'urgent' | 'high' | 'normal';

export interface Note {
  id: string;
  /** May be empty; the screen then shows "Untitled". */
  title: string;
  /** Plain text. `like this` marks inline code and ``` fences mark a code block. */
  body: string;
  createdAt: number;
  updatedAt: number;
}

export interface Todo {
  id: string;
  text: string;
  done: boolean;
  priority: Priority;
  /** Local calendar date as YYYY-MM-DD, or null when the task has no due date. */
  dueDate: string | null;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}
