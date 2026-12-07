<script lang="ts">
  import { layout } from '../../lib/stores/layout.svelte';
  import { notes } from '../../lib/stores/notes.svelte';
  import Icon from '../icons/Icon.svelte';

  const count = $derived(notes.list.length);

  /** Each note keeps its own tint, from its id, so a card does not change colour when the order changes. */
  function wash(id: string): number {
    let sum = 0;
    for (const char of id) sum = (sum + char.charCodeAt(0)) % 6;
    return sum;
  }
</script>

{#if !layout.compact}
  <header class="header">
    <div class="titles">
      <h1>Notes</h1>
      <p class="count">{count} {count === 1 ? 'note' : 'notes'}</p>
    </div>
    <button class="new" type="button" onclick={() => notes.startNew()}>
      <Icon name="plus" size={18} />
      New note
    </button>
  </header>
{/if}

{#if count === 0}
  <p class="empty">
    No notes yet. {layout.compact ? 'Tap + to write one.' : 'Press New note to write one.'}
  </p>
{:else}
  <ul class="grid">
    {#each notes.list as note (note.id)}
      <li>
        <button class="card w{wash(note.id)}" type="button" onclick={() => notes.open(note)}>
          <span class="title" class:untitled={!note.title}>{note.title || 'Untitled'}</span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 22px;
  }

  .titles {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 40px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }

  .count {
    margin: 0;
    font-size: 15px;
    color: var(--text-muted);
  }

  .new {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 16px;
    border: none;
    border-radius: var(--radius-md);
    background: var(--accent);
    color: var(--accent-ink);
    font-weight: 600;
  }

  .new:hover {
    background: var(--accent-hover);
  }

  /* A grid of cards that show only the title, each with a soft tint. */
  .grid {
    flex: 1;
    min-height: 0;
    margin: 0 -4px;
    padding: 4px 4px 4px;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    grid-auto-rows: min-content;
    gap: 14px;
    overflow-y: auto;
  }

  .card {
    width: 100%;
    min-height: 108px;
    display: flex;
    align-items: flex-end;
    padding: 16px;
    border: 1px solid transparent;
    border-radius: 18px;
    background: linear-gradient(150deg, var(--from), var(--to));
    text-align: left;
  }

  .card:hover {
    border-color: color-mix(in srgb, var(--accent) 45%, transparent);
  }

  .w0 {
    --from: #3a2f66;
    --to: #241d42;
  }

  .w1 {
    --from: #2c3a66;
    --to: #1b2342;
  }

  .w2 {
    --from: #4a2f66;
    --to: #2e1d42;
  }

  .w3 {
    --from: #2f4f66;
    --to: #1d3042;
  }

  .w4 {
    --from: #5a3a66;
    --to: #38233f;
  }

  .w5 {
    --from: #2f5a66;
    --to: #1d383f;
  }

  .title {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.3;
    color: #fff;
  }

  .untitled {
    font-weight: 500;
    opacity: 0.7;
  }

  @media (max-width: 760px) {
    .grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      padding-bottom: 92px;
    }

    .card {
      min-height: 92px;
      padding: 14px;
      border-radius: 16px;
    }
  }

  .empty {
    margin: 0;
    padding-top: 48px;
    text-align: center;
    color: var(--text-faint);
  }
</style>
