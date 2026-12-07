import type { Driver } from './driver';
import { migrate } from './migrations';

let ready: Promise<Driver> | undefined;

const isTauri = () => '__TAURI_INTERNALS__' in window;

/** Opens the database once, brings its schema up to date, and returns it. */
export function getDb(): Promise<Driver> {
  ready ??= open();
  return ready;
}

async function open(): Promise<Driver> {
  // The installed app stores data in a SQLite file; a plain browser (npm run dev) uses the test driver.
  const driver = isTauri()
    ? await (await import('./drivers/tauri')).createTauriDriver()
    : await (await import('./drivers/browser')).createBrowserDriver();
  await migrate(driver);
  return driver;
}
