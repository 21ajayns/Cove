<script lang="ts">
  import { clock } from '../../lib/stores/clock.svelte';
  import { layout } from '../../lib/stores/layout.svelte';
  import { notes } from '../../lib/stores/notes.svelte';
  import type { Note } from '../../lib/types/models';
  import { formatDay } from '../../lib/utils/dates';
  import { portraits } from '../../lib/utils/portraits';
  import Icon from '../icons/Icon.svelte';
  import NoteBody from './NoteBody.svelte';

  let { note }: { note: Note } = $props();

  let confirming = $state(false);
</script>

{#if layout.compact}
  <!-- Phone: the picture carries the title, the note sits on a card, and the actions float at the bottom. -->
  <div class="m-page">
    <header class="hero">
      <img src={portraits.notes.src} alt="" />
      <button
        class="m-back"
        type="button"
        aria-label="Back to notes"
        onclick={() => notes.showList()}
      >
        <Icon name="chevron-left" size={22} />
      </button>
      <div class="m-title">
        <h1 class:untitled={!note.title}>{note.title || 'Untitled'}</h1>
        <span class="tag">Edited {formatDay(note.updatedAt, clock.today).toLowerCase()}</span>
      </div>
    </header>
    <div class="card"><NoteBody body={note.body} /></div>
  </div>

  <div class="dock">
    {#if confirming}
      <button class="keep" type="button" onclick={() => (confirming = false)}>Keep</button>
      <button class="sure" type="button" onclick={() => notes.remove(note)}>Delete note</button>
    {:else}
      <button class="edit" type="button" onclick={() => notes.startEdit()}>
        <Icon name="edit" size={20} />
        Edit
      </button>
      <button class="del" type="button" onclick={() => (confirming = true)}>
        <Icon name="trash" size={20} />
        Delete
      </button>
    {/if}
  </div>
{:else}
  <div class="bar">
    <button
      class="back icon-btn"
      type="button"
      aria-label="Back to notes"
      onclick={() => notes.showList()}
    >
      <Icon name="chevron-left" size={18} />
      <span class="label">Notes</span>
    </button>

    <div class="actions">
      {#if confirming}
        <button class="sure" type="button" onclick={() => notes.remove(note)}>Delete note</button>
        <button type="button" onclick={() => (confirming = false)}>Keep</button>
      {:else}
        <button
          class="icon-btn"
          type="button"
          aria-label="Edit note"
          onclick={() => notes.startEdit()}
        >
          <Icon name="edit" size={16} />
          <span class="label">Edit</span>
        </button>
        <button
          class="icon-btn danger"
          type="button"
          aria-label="Delete note"
          onclick={() => (confirming = true)}
        >
          <Icon name="trash" size={16} />
          <span class="label">Delete</span>
        </button>
      {/if}
    </div>
  </div>

  <div class="page">
    <h1 class:untitled={!note.title}>{note.title || 'Untitled'}</h1>
    <p class="meta">Edited {formatDay(note.updatedAt, clock.today).toLowerCase()}</p>

    <NoteBody body={note.body} />
  </div>
{/if}

<style>
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 18px;
  }

  .back {
    padding-left: 0;
    border-color: transparent;
    background: none;
    color: var(--text-muted);
  }

  .back:hover {
    background: none;
    color: var(--text);
  }

  .actions {
    display: flex;
    gap: 8px;
  }

  button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 14px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    background: var(--surface);
    font-size: 14px;
    font-weight: 600;
  }

  button:hover {
    background: var(--surface-hover);
  }

  .danger {
    color: var(--danger-text);
  }

  .danger:hover {
    border-color: var(--danger-border);
    background: var(--danger-surface);
  }

  .sure {
    border-color: var(--danger);
    background: var(--danger);
    color: #fff;
  }

  .sure:hover {
    background: var(--danger);
  }

  .page {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding-right: 4px;
  }

  h1 {
    margin: 0 0 4px;
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.02em;
    color: var(--text-strong);
    overflow-wrap: anywhere;
  }

  .untitled {
    font-weight: 500;
    color: var(--text-faint);
  }

  .meta {
    margin: 0 0 20px;
    font-size: 13px;
    color: var(--text-faint);
  }

  /* Phone */
  .m-page {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding-bottom: 110px;
  }

  .hero {
    position: relative;
    height: 200px;
    margin: 8px 0 -22px;
    border: 1px solid var(--border);
    border-radius: 18px;
    overflow: hidden;
  }

  .hero img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 58%;
  }

  /* Darkens the top (for the back button) and the bottom (for the title). */
  .hero::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(18, 17, 25, 0.5) 0%,
      rgba(18, 17, 25, 0) 32%,
      rgba(18, 17, 25, 0.88) 100%
    );
  }

  .m-back {
    position: absolute;
    top: 10px;
    left: 10px;
    z-index: 2;
    display: grid;
    place-items: center;
    width: 44px;
    min-height: 44px;
    padding: 0;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 50%;
    background: rgba(18, 17, 25, 0.6);
    color: var(--text-strong);
    backdrop-filter: blur(8px);
  }

  .m-title {
    position: absolute;
    left: 16px;
    right: 16px;
    bottom: 34px;
    z-index: 1;
  }

  .m-title h1 {
    margin: 0 0 8px;
    font-size: 27px;
    line-height: 1.15;
    letter-spacing: -0.02em;
    font-weight: 800;
  }

  .tag {
    display: inline-block;
    padding: 2px 10px;
    border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
    border-radius: 12px;
    background: color-mix(in srgb, var(--accent) 22%, transparent);
    font-size: 12px;
    font-weight: 600;
    color: var(--text);
  }

  .card {
    position: relative;
    z-index: 1;
    padding: 20px 18px 8px;
    border: 1px solid var(--border);
    border-radius: 22px;
    background: var(--surface);
  }

  .dock {
    position: fixed;
    left: 24px;
    right: 24px;
    bottom: calc(18px + env(safe-area-inset-bottom));
    z-index: 5;
    display: flex;
    gap: 8px;
    padding: 8px;
    border: 1px solid var(--border-strong);
    border-radius: 28px;
    background: color-mix(in srgb, var(--surface-raised, #1f1c28) 92%, transparent);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(10px);
  }

  .dock button {
    flex: 1;
    justify-content: center;
    min-height: 48px;
    padding: 0;
    border: none;
    border-radius: 20px;
    background: none;
    font-size: 14px;
    font-weight: 700;
  }

  .dock .edit {
    background: var(--accent);
    color: var(--accent-ink);
  }

  .dock .del {
    color: var(--danger-text);
  }

  .dock .sure {
    background: var(--danger);
    color: #fff;
  }
</style>
