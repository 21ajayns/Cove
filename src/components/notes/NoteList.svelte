<script lang="ts">
  import { clock } from '../../lib/stores/clock.svelte';
  import { layout } from '../../lib/stores/layout.svelte';
  import { notes } from '../../lib/stores/notes.svelte';
  import { formatDay } from '../../lib/utils/dates';
  import { snippet } from '../../lib/utils/noteText';
  import Icon from '../icons/Icon.svelte';

  const count = $derived(notes.list.length);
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
  <ul class="list">
    {#each notes.list as note (note.id)}
      {@const preview = snippet(note.body)}
      <li>
        <button class="card" type="button" onclick={() => notes.open(note)}>
          <span class="text">
            <span class="title" class:untitled={!note.title}>{note.title || 'Untitled'}</span>
            {#if preview}<span class="preview">{preview}</span>{/if}
            <span class="when under">{formatDay(note.updatedAt, clock.today)}</span>
          </span>
          <span class="when beside">{formatDay(note.updatedAt, clock.today)}</span>
          <span class="go"><Icon name="chevron-right" size={18} /></span>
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

  .list {
    flex: 1;
    min-height: 0;
    margin: 0 -4px;
    padding: 0 4px 4px;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
  }

  .card {
    width: 100%;
    min-height: 96px;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 18px 16px 22px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--surface);
    text-align: left;
  }

  .card:hover {
    border-color: var(--border-strong);
    background: var(--surface-hover);
  }

  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .title {
    font-size: 17px;
    font-weight: 700;
    color: var(--text-strong);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .untitled {
    font-weight: 500;
    color: var(--text-faint);
  }

  /* The first two lines of the note. */
  .preview {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
    font-size: 14px;
    line-height: 1.5;
    color: var(--text-muted);
  }

  .when {
    flex-shrink: 0;
    font-size: 12.5px;
    color: var(--text-faint);
  }

  .go {
    flex-shrink: 0;
    display: flex;
    color: var(--text-faint);
  }

  /* The date sits beside the card on a wide screen and under the preview on a phone. */
  .under {
    display: none;
  }

  @media (max-width: 760px) {
    .list {
      margin: 0 -4px;
      padding-bottom: 92px;
      gap: 9px;
    }

    .card {
      min-height: 92px;
      gap: 10px;
      padding: 14px 12px 14px 16px;
    }

    .title {
      font-size: 16.5px;
    }

    .preview {
      font-size: 13.5px;
    }

    .under {
      display: block;
    }

    .beside {
      display: none;
    }
  }

  .empty {
    margin: 0;
    padding-top: 48px;
    text-align: center;
    color: var(--text-faint);
  }
</style>
