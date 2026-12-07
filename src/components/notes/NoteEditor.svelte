<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { layout } from '../../lib/stores/layout.svelte';
  import { notes, type Draft } from '../../lib/stores/notes.svelte';
  import { highlightHtml, toggleCode } from '../../lib/utils/noteText';
  import Icon from '../icons/Icon.svelte';

  /** Writing a note. The same page is used for a new note and for editing one. */
  let { draft }: { draft: Draft } = $props();

  let titleBox = $state<HTMLInputElement>();
  let bodyBox = $state<HTMLTextAreaElement>();
  let hasSelection = $state(false);

  // The text box grows with its text, so the page scrolls instead of the box.
  function fitHeight() {
    if (!bodyBox) return;
    bodyBox.style.height = 'auto';
    bodyBox.style.height = `${bodyBox.scrollHeight}px`;
  }

  $effect(() => {
    void draft.body;
    fitHeight();
  });

  onMount(() => {
    (draft.id === null ? titleBox : bodyBox)?.focus();

    const onSelectionChange = () => {
      if (document.activeElement === bodyBox) updateSelection();
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  });

  function updateSelection() {
    hasSelection = !!bodyBox && bodyBox.selectionStart !== bodyBox.selectionEnd;
  }

  async function markAsCode() {
    if (!bodyBox || bodyBox.selectionStart === bodyBox.selectionEnd) return;
    const edit = toggleCode(draft.body, bodyBox.selectionStart, bodyBox.selectionEnd);
    draft.body = edit.value;
    await tick();
    bodyBox.focus();
    bodyBox.setSelectionRange(edit.selectionStart, edit.selectionEnd);
    updateSelection();
  }

  function onKeydown(event: KeyboardEvent) {
    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return;
    const key = event.key.toLowerCase();
    if (key === 'e') {
      event.preventDefault();
      markAsCode();
    } else if (key === 's') {
      event.preventDefault();
      notes.save();
    }
  }
</script>

{#snippet toolbar()}
  <div class="toolbar" class:docked={layout.compact}>
    <!-- Pressing the button must not take focus from the text, or the phone keyboard would close. -->
    <button
      class="mark"
      type="button"
      disabled={!hasSelection}
      onpointerdown={(event) => event.preventDefault()}
      onclick={markAsCode}
    >
      <Icon name="code" size={18} />
      Mark as code
    </button>
    <span class="hint">
      {#if layout.compact}
        Select words, then tap.<br />Tap again to undo.<br />
        <b>##</b> Title · <b>Name :: value</b>
      {:else}
        Select words, then press the button or <kbd>Ctrl</kbd> + <kbd>E</kbd>. Select again to undo.
        Start a line with <b>##</b> for a title, or write <b>Name :: value</b> for a row.
      {/if}
    </span>
  </div>
{/snippet}

<div class="bar">
  <button class="back" type="button" onclick={() => notes.cancelEdit()}>
    <Icon name="chevron-left" size={18} />
    Cancel
  </button>
  <button class="save" type="button" onclick={() => notes.save()}>Save</button>
</div>

<div class="page">
  <input
    class="title"
    bind:this={titleBox}
    bind:value={draft.title}
    placeholder="Title"
    aria-label="Note title"
    maxlength="120"
    autocomplete="off"
  />

  {#if !layout.compact}{@render toolbar()}{/if}

  <div class="editor">
    <div class="mirror" aria-hidden="true">{@html highlightHtml(draft.body)}</div>
    <textarea
      bind:this={bodyBox}
      bind:value={draft.body}
      placeholder="Write your note…"
      aria-label="Note text"
      spellcheck="false"
      onkeydown={onKeydown}
      onselect={updateSelection}
      onkeyup={updateSelection}
      onmouseup={updateSelection}
      ontouchend={updateSelection}></textarea>
  </div>
</div>

<!-- On a phone the button stays in a bar just above the keyboard. -->
{#if layout.compact}{@render toolbar()}{/if}

<style>
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 18px;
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

  button:hover:not(:disabled) {
    background: var(--surface-hover);
  }

  button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .back {
    padding-left: 0;
    border-color: transparent;
    background: none;
    color: var(--text-muted);
  }

  .save {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--accent-ink);
  }

  .save:hover:not(:disabled) {
    background: var(--accent-hover);
  }

  .page {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding-right: 4px;
  }

  .title {
    width: 100%;
    margin-bottom: 14px;
    padding: 2px 0 12px;
    border: none;
    border-bottom: 1px solid var(--border);
    outline: none;
    background: none;
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }

  .title::placeholder {
    color: var(--text-faint);
  }

  .title:focus {
    border-color: var(--accent);
  }

  .toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 14px;
    margin-bottom: 12px;
  }

  .hint {
    font-size: 13px;
    color: var(--text-faint);
  }

  .hint b {
    font-weight: 600;
    color: var(--text-muted);
  }

  kbd {
    padding: 1px 6px;
    border: 1px solid var(--border-strong);
    border-radius: 5px;
    background: var(--surface);
    font: 600 11.5px var(--font-mono);
    color: var(--text-muted);
  }

  /* The highlight layer and the text box share every measurement, so the marks line up behind the words. */
  .editor {
    position: relative;
  }

  .mirror,
  textarea {
    width: 100%;
    margin: 0;
    padding: 12px 14px;
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    font-family: var(--font-sans);
    font-size: 16px;
    line-height: 1.7;
    letter-spacing: normal;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .mirror {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-color: var(--border);
    background: var(--surface);
    color: transparent;
    pointer-events: none;
  }

  .editor:focus-within .mirror {
    border-color: var(--accent);
  }

  textarea {
    position: relative;
    display: block;
    min-height: 240px;
    outline: none;
    resize: none;
    overflow: hidden;
    background: transparent;
    caret-color: var(--accent);
  }

  textarea::selection {
    background: color-mix(in srgb, var(--accent) 45%, transparent);
  }

  textarea::placeholder {
    color: var(--text-faint);
  }

  /* Phone: full-width top bar, and the Mark as code bar docked above the keyboard. */
  @media (max-width: 760px) {
    .bar {
      height: 56px;
      margin: 0 0 4px;
    }

    .back :global(svg) {
      display: none;
    }

    .back,
    .save {
      min-height: 44px;
      padding: 0 16px;
    }

    .page {
      padding-right: 0;
    }

    .title {
      font-size: 24px;
    }

    .toolbar.docked {
      flex-shrink: 0;
      flex-wrap: nowrap;
      gap: 12px;
      margin: 8px 0 10px;
      padding: 8px 10px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      background: var(--surface);
    }

    .toolbar.docked .mark {
      flex-shrink: 0;
      white-space: nowrap;
    }

    .toolbar.docked .hint {
      font-size: 12.5px;
      line-height: 1.3;
    }
  }

  .mirror :global(.hl) {
    border-radius: 4px;
    background: color-mix(in srgb, var(--accent) 20%, transparent);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent);
  }
</style>
