<script lang="ts">
  import { notes } from '../../lib/stores/notes.svelte';
  import { registerBack } from '../../lib/utils/backButton';
  import NoteEditor from './NoteEditor.svelte';
  import NoteList from './NoteList.svelte';
  import NoteReader from './NoteReader.svelte';

  // While a note is open (reading or writing), the phone's back button steps back one page.
  let release: (() => void) | null = null;

  async function onBack() {
    release = null;
    await notes.goBack();
    // Still inside a note (reader after saving, or a failed save): keep the next back press working.
    if (notes.mode !== 'list' && !release) release = registerBack(onBack);
  }

  $effect(() => {
    const open = notes.mode !== 'list';
    if (open && !release) release = registerBack(onBack);
    else if (!open && release) {
      release();
      release = null;
    }
  });

  // Leaving the Notes screen (or the app) hands back whatever history entry is still held.
  $effect(() => () => {
    release?.();
    release = null;
  });
</script>

<section class="view" aria-label="Notes">
  {#if notes.error}
    <div class="error" role="alert">
      <span>Something went wrong: {notes.error}</span>
      <button onclick={() => notes.dismissError()}>Dismiss</button>
    </div>
  {/if}

  {#if notes.status === 'loading'}
    <p class="empty">Loading…</p>
  {:else if notes.status === 'error'}
    <p class="empty">Your notes couldn't be loaded.</p>
  {:else if notes.mode === 'edit' && notes.draft}
    <NoteEditor draft={notes.draft} />
  {:else if notes.mode === 'read' && notes.current}
    {#key notes.current.id}
      <NoteReader note={notes.current} />
    {/key}
  {:else}
    <NoteList />
  {/if}
</section>

<style>
  .view {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .empty {
    margin: 0;
    padding-top: 48px;
    text-align: center;
    color: var(--text-faint);
  }

  .error {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
    padding: 10px 14px;
    border: 1px solid var(--danger-border);
    border-radius: var(--radius-md);
    background: var(--danger-surface);
    color: var(--danger-text);
    font-size: 14px;
  }

  .error button {
    min-height: 36px;
    padding: 0 12px;
    border: 1px solid var(--danger-border);
    border-radius: var(--radius-sm);
    background: none;
  }
</style>
