import type { Screen } from '../types/models';

/** Which screen is showing. */
class Nav {
  screen = $state<Screen>('todos');

  toggle(): void {
    this.screen = this.screen === 'todos' ? 'notes' : 'todos';
  }
}

export const nav = new Nav();
