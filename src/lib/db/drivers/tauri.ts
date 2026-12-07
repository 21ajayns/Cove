import Database from '@tauri-apps/plugin-sql';
import type { Driver, SqlValue } from '../driver';

/**
 * Desktop (and later mobile) driver: Tauri's SQLite plugin.
 * The database is the file `cove.db` in the app's data folder, so data survives
 * restarts and updates and never leaves the device.
 */
export async function createTauriDriver(): Promise<Driver> {
  const db = await Database.load('sqlite:cove.db');

  return {
    select: <T>(sql: string, params: SqlValue[] = []) => db.select<T[]>(sql, params),
    async execute(sql: string, params: SqlValue[] = []) {
      await db.execute(sql, params);
    },
  };
}
