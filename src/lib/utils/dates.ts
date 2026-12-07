const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as YYYY-MM-DD — the format stored in the database. */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Midnight (local time) at the start of a YYYY-MM-DD date, in milliseconds. */
export function startOfDateKey(key: string): number {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day).getTime();
}

/** The YYYY-MM-DD date `days` days after `key` (use a negative number for earlier). */
export function addDays(key: string, days: number): string {
  const date = new Date(startOfDateKey(key));
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** e.g. "Saturday, 5 December" */
export function formatLongDate(date: Date): string {
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
  const dayMonth = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  return `${weekday}, ${dayMonth}`;
}

/** "Today", "Yesterday", or e.g. "Mon, 30 Nov" for a timestamp. `todayKey` is today's YYYY-MM-DD. */
export function formatDay(timestamp: number, todayKey: string): string {
  const key = toDateKey(new Date(timestamp));
  if (key === todayKey) return 'Today';
  if (key === addDays(todayKey, -1)) return 'Yesterday';
  return formatShortDate(key);
}

/** e.g. "Tue, 8 Dec" for a YYYY-MM-DD date */
export function formatShortDate(key: string): string {
  return new Date(startOfDateKey(key)).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
