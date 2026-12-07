<script lang="ts">
  import { onMount } from 'svelte';
  import { layout } from '../../lib/stores/layout.svelte';
  import { todos } from '../../lib/stores/todos.svelte';
  import type { Todo } from '../../lib/types/models';
  import { formatShortDate } from '../../lib/utils/dates';
  import Icon from '../icons/Icon.svelte';
  import BottomSheet from '../layout/BottomSheet.svelte';

  let {
    todo,
    anchor,
    onclose,
    onedit,
  }: {
    todo: Todo;
    /** The element holding the ⋮ button; the menu is placed next to it. */
    anchor: HTMLElement;
    onclose: (restoreFocus?: boolean) => void;
    onedit: () => void;
  } = $props();

  const GAP = 6;
  const EDGE = 8;

  let menu = $state<HTMLElement>();
  let top = $state(0);
  let left = $state(0);
  let confirmingDelete = $state(false);
  let dateInput = $state<HTMLInputElement>();

  // Fixed positioning keeps the menu visible even inside the scrolling list.
  // It opens below the ⋮ button, or above it when there isn't room.
  onMount(() => {
    if (!menu) return;
    const trigger = anchor.getBoundingClientRect();
    const { width, height } = menu.getBoundingClientRect();

    const below = trigger.bottom + GAP;
    const above = trigger.top - GAP - height;
    top = below + height <= window.innerHeight - EDGE ? below : Math.max(EDGE, above);
    left = Math.max(EDGE, trigger.right - width);

    menu.querySelector<HTMLElement>('button')?.focus();

    const close = () => onclose();
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  });

  function handlePointerDown(event: PointerEvent) {
    // On a phone the sheet's dimmed backdrop does the closing.
    if (layout.compact) return;
    if (!anchor.contains(event.target as Node)) onclose();
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onclose(true);
    }
  }

  function openDatePicker() {
    if (!dateInput) return;
    try {
      dateInput.showPicker();
    } catch {
      // Older browsers without showPicker: focusing the input lets the keyboard pick a date.
      dateInput.focus();
    }
  }

  function changeDueDate(event: Event & { currentTarget: HTMLInputElement }) {
    todos.setDueDate(todo, event.currentTarget.value || null);
    onclose(true);
  }

  function remove() {
    onclose();
    todos.remove(todo);
  }
</script>

<svelte:window onpointerdown={handlePointerDown} onkeydown={handleKeydown} />

{#snippet rows()}
  <button class="row" onclick={onedit}>
    <Icon name="edit" size={16} />
    Edit
  </button>

  <div class="due-row">
    <button class="row" onclick={openDatePicker}>
      <Icon name="calendar" size={16} />
      <span class="grow">Set due date</span>
      {#if todo.dueDate}
        <span class="due-value">{formatShortDate(todo.dueDate)}</span>
      {/if}
    </button>
    {#if todo.dueDate}
      <button
        class="clear"
        aria-label="Remove due date"
        title="Remove due date"
        onclick={() => todos.setDueDate(todo, null)}
      >
        <Icon name="x" size={14} />
      </button>
    {/if}
    <!-- Hidden native date picker, opened by the row above. -->
    <input
      class="date-input"
      type="date"
      tabindex="-1"
      aria-hidden="true"
      value={todo.dueDate ?? ''}
      bind:this={dateInput}
      onchange={changeDueDate}
    />
  </div>

  {#if confirmingDelete}
    <div class="confirm">
      <span>Delete this task?</span>
      <div class="confirm-actions">
        <button class="ghost" onclick={() => (confirmingDelete = false)}>Cancel</button>
        <button class="danger-button" onclick={remove}>Delete</button>
      </div>
    </div>
  {:else}
    <button class="row danger" onclick={() => (confirmingDelete = true)}>
      <Icon name="trash" size={16} />
      Delete
    </button>
  {/if}
{/snippet}

{#if layout.compact}
  <BottomSheet label="Task options" onclose={() => onclose()}>
    <p class="task-name">{todo.text}</p>
    <div class="sheet-rows">{@render rows()}</div>
  </BottomSheet>
{:else}
  <div class="menu" bind:this={menu} style:top="{top}px" style:left="{left}px">
    {@render rows()}
  </div>
{/if}

<style>
  .menu {
    position: fixed;
    z-index: 10;
    width: 230px;
    padding: 6px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  }

  .task-name {
    margin: 0 0 8px;
    padding: 0 4px;
    font-size: 16px;
    font-weight: 700;
    color: var(--text-strong);
    overflow-wrap: anywhere;
  }

  /* Bigger rows for thumbs inside the bottom sheet. */
  .sheet-rows :global(.row) {
    min-height: 56px;
    gap: 16px;
    font-size: 16px;
    font-weight: 600;
  }

  .sheet-rows :global(.clear) {
    width: 44px;
    height: 44px;
  }

  .row {
    width: 100%;
    min-height: 40px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 10px;
    border: none;
    border-radius: var(--radius-sm);
    background: none;
    text-align: left;
  }

  .row:hover {
    background: var(--surface-hover);
  }

  .row.danger {
    color: var(--danger-text);
  }

  .due-row {
    position: relative;
    display: flex;
    align-items: center;
  }

  .grow {
    flex: 1;
  }

  .due-value {
    font-size: 13px;
    color: var(--text-muted);
  }

  .clear {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--text-faint);
  }

  .clear:hover {
    background: var(--surface-hover);
    color: var(--text);
  }

  /* Invisible, but kept in the row so the browser opens its picker here. */
  .date-input {
    position: absolute;
    left: 10px;
    bottom: 0;
    width: 1px;
    height: 1px;
    padding: 0;
    border: 0;
    opacity: 0;
    pointer-events: none;
  }

  .confirm {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 6px 10px 4px;
    font-size: 14px;
  }

  .confirm-actions {
    display: flex;
    justify-content: flex-end;
    gap: 6px;
  }

  .ghost,
  .danger-button {
    min-height: 36px;
    padding: 0 14px;
    border-radius: var(--radius-sm);
    font-size: 14px;
  }

  .ghost {
    border: 1px solid var(--border);
    background: none;
  }

  .danger-button {
    border: none;
    background: var(--danger);
    color: #fff;
    font-weight: 600;
  }
</style>
