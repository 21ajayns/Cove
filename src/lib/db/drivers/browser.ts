import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import type { Driver, SqlValue } from '../driver';

/**
 * Browser driver for development: a real SQLite database running in WebAssembly.
 * After every write the whole database is saved to IndexedDB, so data survives reloads.
 * With several tabs open, the last tab to write wins — fine for testing.
 */

const IDB_NAME = 'cove';
const IDB_STORE = 'files';
const IDB_KEY = 'cove.sqlite';

export async function createBrowserDriver(): Promise<Driver> {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  const saved = await idbGet(IDB_KEY);
  const db = saved ? new SQL.Database(saved) : new SQL.Database();

  async function select<T>(sql: string, params: SqlValue[] = []): Promise<T[]> {
    const statement = db.prepare(sql);
    try {
      statement.bind(params);
      const rows: T[] = [];
      while (statement.step()) rows.push(statement.getAsObject() as T);
      return rows;
    } finally {
      statement.free();
    }
  }

  async function execute(sql: string, params: SqlValue[] = []): Promise<void> {
    db.run(sql, params);
    await idbPut(IDB_KEY, db.export());
  }

  return { select, execute };
}

// ---- IndexedDB helpers ---------------------------------------------------------------

let idbPromise: Promise<IDBDatabase> | undefined;

function openIdb(): Promise<IDBDatabase> {
  idbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(IDB_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return idbPromise;
}

async function idbGet(key: string): Promise<Uint8Array | undefined> {
  const idb = await openIdb();
  return new Promise((resolve, reject) => {
    const request = idb.transaction(IDB_STORE).objectStore(IDB_STORE).get(key);
    request.onsuccess = () => resolve(request.result as Uint8Array | undefined);
    request.onerror = () => reject(request.error);
  });
}

async function idbPut(key: string, value: Uint8Array): Promise<void> {
  const idb = await openIdb();
  return new Promise((resolve, reject) => {
    const transaction = idb.transaction(IDB_STORE, 'readwrite');
    transaction.objectStore(IDB_STORE).put(value, key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}
