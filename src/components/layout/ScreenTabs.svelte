<script lang="ts">
  import { nav } from '../../lib/stores/nav.svelte';
  import type { Screen } from '../../lib/types/models';

  const TABS: { screen: Screen; label: string }[] = [
    { screen: 'todos', label: 'Today' },
    { screen: 'notes', label: 'Notes' },
  ];
</script>

<nav class="tabs" aria-label="Screens">
  {#each TABS as tab (tab.screen)}
    <button
      type="button"
      aria-current={nav.screen === tab.screen ? 'page' : undefined}
      onclick={() => (nav.screen = tab.screen)}
    >
      {tab.label}
    </button>
  {/each}
</nav>

<style>
  .tabs {
    align-self: flex-start;
    display: inline-flex;
    gap: 4px;
    margin-bottom: 22px;
    padding: 4px;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
  }

  button {
    min-height: 36px;
    padding: 0 18px;
    border: none;
    border-radius: 9px;
    background: none;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
  }

  button:hover {
    color: var(--text);
  }

  button[aria-current='page'] {
    background: var(--accent);
    color: var(--accent-ink);
  }
</style>
