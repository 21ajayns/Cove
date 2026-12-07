export type SqlValue = string | number | null;

/**
 * The small database API the app relies on. Each platform supplies one:
 * - browser (development): SQLite compiled to WebAssembly, saved in IndexedDB
 * - desktop app (and mobile later): Tauri's SQLite plugin, saved as a file on the device
 *
 * Queries use `?` placeholders, which both drivers understand.
 */
export interface Driver {
  select<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
  execute(sql: string, params?: SqlValue[]): Promise<void>;
}
