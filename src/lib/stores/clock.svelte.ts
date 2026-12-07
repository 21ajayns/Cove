import { toDateKey } from '../utils/dates';

const TICK_MS = 30_000;

/** The current time, refreshed regularly so "Today" rolls over at midnight without a reload. */
class Clock {
  now = $state(new Date());
  today = $derived(toDateKey(this.now));

  constructor() {
    setInterval(() => (this.now = new Date()), TICK_MS);
  }
}

export const clock = new Clock();
