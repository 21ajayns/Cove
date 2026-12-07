<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { layout } from '../../lib/stores/layout.svelte';
  import { notes, type Draft } from '../../lib/stores/notes.svelte';
  import { highlightHtml, makeLink, toggleCode } from '../../lib/utils/noteText';
  import Icon from '../icons/Icon.svelte';

  /** Writing a note. The same page is used for a new note and for editing one. */
  let { draft }: { draft: Draft } = $props();

  let titleBox = $state<HTMLInputElement>();
  let bodyBox = $state<HTMLTextAreaElement>();
  let editorBox = $state<HTMLDivElement>();
  let mirrorBox = $state<HTMLDivElement>();
  let hasSelection = $state(false);
  /** A link can only be made from words on one line. */
  let canLink = $state(false);

  // Making a link: the selected words are kept while the address is typed.
  let linkMode = $state(false);
  let linkUrl = $state('');
  let linkBad = $state(false);
  let linkInput = $state<HTMLInputElement>();
  let linkRange = $state({ start: 0, end: 0 });
  let bubble = $state<{ left: number; top: number } | null>(null);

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
    if (linkMode) return;
    hasSelection = !!bodyBox && bodyBox.selectionStart !== bodyBox.selectionEnd;
    canLink =
      hasSelection &&
      !!bodyBox &&
      !bodyBox.value.slice(bodyBox.selectionStart, bodyBox.selectionEnd).includes('\n');
    positionBubble();
  }

  // Finds where a character of the text sits in the highlight layer, which has the same characters.
  function pointAt(root: HTMLElement, offset: number) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let left = offset;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent?.length ?? 0;
      if (left <= length) return { node, offset: left };
      left -= length;
    }
    return null;
  }

  // The bubble sits centred above the first line of the selected words.
  function positionBubble() {
    bubble = null;
    if (layout.compact || !bodyBox || !mirrorBox || !editorBox || !hasSelection) return;
    const from = pointAt(mirrorBox, bodyBox.selectionStart);
    const to = pointAt(mirrorBox, bodyBox.selectionEnd);
    if (!from || !to) return;
    const range = document.createRange();
    range.setStart(from.node, from.offset);
    range.setEnd(to.node, to.offset);
    const rect = range.getClientRects()[0];
    if (!rect) return;
    const host = editorBox.getBoundingClientRect();
    const half = linkMode ? 215 : 80;
    const centre = rect.left - host.left + rect.width / 2;
    bubble = {
      left: Math.min(Math.max(centre, half), Math.max(host.width - half, half)),
      top: rect.top - host.top,
    };
  }

  async function startLink() {
    if (!bodyBox || !canLink) return;
    linkRange = { start: bodyBox.selectionStart, end: bodyBox.selectionEnd };
    linkUrl = '';
    linkBad = false;
    linkMode = true;
    positionBubble();
    await tick();
    linkInput?.focus();
  }

  async function backToText(caretAt: { start: number; end: number }) {
    linkMode = false;
    await tick();
    bodyBox?.focus();
    bodyBox?.setSelectionRange(caretAt.start, caretAt.end);
    updateSelection();
  }

  async function addLink() {
    const edit = makeLink(draft.body, linkRange.start, linkRange.end, linkUrl);
    if (!edit) {
      linkBad = true;
      return;
    }
    draft.body = edit.value;
    await tick();
    await backToText({ start: edit.selectionStart, end: edit.selectionEnd });
  }

  function onLinkKey(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addLink();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      backToText(linkRange);
    }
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
    } else if (key === 'k') {
      event.preventDefault();
      startLink();
    } else if (key === 's') {
      event.preventDefault();
      notes.save();
    }
  }
</script>

{#snippet linkForm()}
  <div class="linkform">
    <label for="link-address">
      Address for “<span class="words">{draft.body.slice(linkRange.start, linkRange.end)}</span>”
    </label>
    <div class="field">
      <input
        id="link-address"
        bind:this={linkInput}
        bind:value={linkUrl}
        class:bad={linkBad}
        oninput={() => (linkBad = false)}
        onkeydown={onLinkKey}
        placeholder="Paste the address"
        inputmode="url"
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
      />
      <button class="go" type="button" onclick={addLink}>Add</button>
    </div>
    {#if linkBad}<span class="oops">That is not a web address.</span>{/if}
  </div>
{/snippet}

{#snippet toolbar()}
  <div class="toolbar" class:docked={layout.compact}>
    {#if layout.compact && linkMode}
      {@render linkForm()}
    {:else}
      <div class="buttons">
        <!-- Pressing a button must not take focus from the text, or the phone keyboard would close. -->
        <button
          class="mark"
          type="button"
          disabled={!hasSelection}
          onpointerdown={(event) => event.preventDefault()}
          onclick={markAsCode}
        >
          <Icon name="code" size={18} />
          {layout.compact ? 'Code' : 'Mark as code'}
        </button>
        {#if layout.compact}
          <button
            class="mark"
            type="button"
            disabled={!canLink}
            onpointerdown={(event) => event.preventDefault()}
            onclick={startLink}
          >
            <Icon name="link" size={18} />
            Link
          </button>
        {/if}
      </div>
      <span class="hint">
        {#if layout.compact}
          Select words, then tap.<br />Tap again to undo.<br />
          <b>##</b> Title · <b>Name :: value</b>
        {:else}
          Select words and choose <b>Link</b> or <b>Code</b> (<kbd>Ctrl</kbd> + <kbd>K</kbd>,
          <kbd>Ctrl</kbd> + <kbd>E</kbd>). Start a line with <b>##</b> for a title, or write
          <b>Name :: value</b> for a row.
        {/if}
      </span>
    {/if}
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

  <div class="editor" bind:this={editorBox}>
    <div class="mirror" bind:this={mirrorBox} aria-hidden="true">
      {@html highlightHtml(draft.body)}
    </div>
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
      ontouchend={updateSelection}
      oninput={updateSelection}></textarea>

    {#if bubble && (hasSelection || linkMode)}
      <div
        class="bubble"
        class:wide={linkMode}
        role="toolbar"
        aria-label="Selected words"
        style="left: {bubble.left}px; top: {bubble.top}px"
      >
        {#if linkMode}
          {@render linkForm()}
        {:else}
          <button
            class="on"
            type="button"
            disabled={!canLink}
            onpointerdown={(event) => event.preventDefault()}
            onclick={startLink}
          >
            <Icon name="link" size={16} />
            Link
          </button>
          <button
            type="button"
            onpointerdown={(event) => event.preventDefault()}
            onclick={markAsCode}
          >
            <Icon name="code" size={16} />
            Code
          </button>
        {/if}
      </div>
    {/if}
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

  .buttons {
    display: flex;
    gap: 8px;
  }

  .hint {
    font-size: 13px;
    color: var(--text-faint);
  }

  /* The little menu that appears above selected words. */
  .bubble {
    position: absolute;
    z-index: 3;
    display: flex;
    gap: 2px;
    padding: 4px;
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    background: var(--surface-raised);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
    transform: translate(-50%, calc(-100% - 10px));
  }

  .bubble::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    width: 10px;
    height: 10px;
    margin: -6px 0 0 -5px;
    border-right: 1px solid var(--border-strong);
    border-bottom: 1px solid var(--border-strong);
    background: var(--surface-raised);
    transform: rotate(45deg);
  }

  .bubble.wide {
    display: block;
    width: min(420px, calc(100% - 8px));
    padding: 12px;
    border-radius: 14px;
  }

  .bubble button:not(.go) {
    min-height: 34px;
    padding: 0 12px;
    border-color: transparent;
    border-radius: 9px;
    background: none;
    font-size: 13.5px;
    font-weight: 700;
  }

  .bubble button.on {
    background: color-mix(in srgb, var(--accent) 20%, transparent);
    color: var(--accent);
  }

  .bubble button:not(.go):hover:not(:disabled) {
    background: var(--surface-hover);
  }

  .bubble button.on:hover:not(:disabled) {
    background: color-mix(in srgb, var(--accent) 28%, transparent);
  }

  .linkform {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 6px;
  }

  .linkform label {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-faint);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .linkform .words {
    color: var(--text-muted);
  }

  .field {
    display: flex;
    gap: 8px;
  }

  .field input {
    flex: 1;
    min-height: 40px;
    padding: 0 12px;
    border: 1px solid var(--accent);
    border-radius: 10px;
    outline: none;
    background: var(--bg);
    font: 13.5px var(--font-mono);
    color: var(--text);
  }

  .field input.bad {
    border-color: var(--danger-text);
  }

  .go {
    flex: none;
    justify-content: center;
    padding: 0 16px;
    border-color: var(--accent);
    border-radius: 10px;
    background: var(--accent);
    color: var(--accent-ink);
    font-weight: 700;
  }

  .go:hover:not(:disabled) {
    background: var(--accent-hover);
  }

  .oops {
    font-size: 12px;
    color: var(--danger-text);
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
