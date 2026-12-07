import type { Driver } from './driver';

/**
 * Database schema history. Entry N upgrades the database from version N to N + 1.
 * Never edit an entry once it has shipped — add a new one instead, so existing
 * databases on PC and phone upgrade without losing data.
 * Statements run one at a time, in order.
 */
const MIGRATIONS: string[][] = [
  // v1: todos
  [
    `CREATE TABLE todos (
      id           TEXT    PRIMARY KEY,
      text         TEXT    NOT NULL,
      done         INTEGER NOT NULL DEFAULT 0,
      priority     INTEGER NOT NULL DEFAULT 1,
      due_date     TEXT,
      created_at   INTEGER NOT NULL,
      updated_at   INTEGER NOT NULL,
      completed_at INTEGER
    )`,
    `CREATE INDEX idx_todos_due_date ON todos (due_date)`,
  ],
  // v2: notes
  [
    `CREATE TABLE notes (
      id         TEXT    PRIMARY KEY,
      title      TEXT    NOT NULL,
      body       TEXT    NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )`,
  ],
  // v3: a square picture for each note, kept as a small image (data URL)
  [`ALTER TABLE notes ADD COLUMN icon TEXT`],
];

/** Brings the database up to the latest version, tracked in SQLite's `user_version`. */
export async function migrate(driver: Driver): Promise<void> {
  const [row] = await driver.select<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  for (let version = current; version < MIGRATIONS.length; version++) {
    for (const statement of MIGRATIONS[version]) {
      await driver.execute(statement);
    }
    await driver.execute(`PRAGMA user_version = ${version + 1}`);
  }
}
