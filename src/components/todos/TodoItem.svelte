<script lang="ts">
  import { clock } from '../../lib/stores/clock.svelte';
  import { isOverdue, todos } from '../../lib/stores/todos.svelte';
  import type { Priority, Todo } from '../../lib/types/models';
  import { addDays, formatShortDate } from '../../lib/utils/dates';
  import Icon from '../icons/Icon.svelte';
  import PriorityIcon from './PriorityIcon.svelte';
  import PriorityMenu from './PriorityMenu.svelte';
  import TodoMenu from './TodoMenu.svelte';

  let { todo }: { todo: Todo } = $props();

  let editing = $state(false);
  let draft = $state('');
  let menuOpen = $state(false);
  let menuAnchor = $state<HTMLElement>();
  let menuButton = $state<HTMLButtonElement>();

  const overdue = $derived(isOverdue(todo));
  const urgent = $derived(!todo.done && todo.priority === 'urgent');

  /** The small line under the task name: wording and colour depend on how close the date is. */
  const due = $derived.by(() => {
    if (!todo.dueDate || todo.done) return null;
    const date = todo.dueDate;
    if (overdue) return { tone: 'late', label: `Overdue · ${formatShortDate(date)}` };
    if (date === clock.today) return { tone: 'today', label: 'Due today' };
    if (date === addDays(clock.today, 1)) return { tone: 'soon', label: 'Due tomorrow' };
    return { tone: 'later', label: `Due ${formatShortDate(date)}` };
  });

  let priorityOpen = $state(false);
  let priorityAnchor = $state<HTMLElement>();
  let priorityButton = $state<HTMLButtonElement>();

  const PRIORITY_NAMES: Record<Priority, string> = {
    urgent: 'Urgent',
    high: 'High',
    normal: 'Normal',
  };

  function startEdit() {
    menuOpen = false;
    draft = todo.text;
    editing = true;
  }

  function finishEdit(save: boolean) {
    if (!editing) return;
    editing = false;
    if (save) todos.rename(todo, draft);
  }

  function handleEditKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') finishEdit(true);
    else if (event.key === 'Escape') finishEdit(false);
  }

  function closeMenu(restoreFocus = false) {
    menuOpen = false;
    if (restoreFocus) menuButton?.focus();
  }

  function closePriority(restoreFocus = false) {
    priorityOpen = false;
    if (restoreFocus) priorityButton?.focus();
  }

  function focusAndSelect(node: HTMLInputElement) {
    node.focus();
    node.select();
  }
</script>

<div class="item" class:done={todo.done} class:urgent>
  <button
    class="check"
    aria-label={todo.done ? 'Mark not complete' : 'Mark complete'}
    onclick={() => todos.toggle(todo)}
  >
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      {#if todo.done}
        <rect x="0" y="0" width="28" height="28" rx="7" class="check-fill" />
        <path d="M8.5 14.4l3.6 3.6 7.4-8" class="check-mark" />
      {:else}
        <rect x="1" y="1" width="26" height="26" rx="6" class="check-ring" />
      {/if}
    </svg>
  </button>

  {#if editing}
    <input
      class="edit"
      aria-label="Task text"
      maxlength="500"
      bind:value={draft}
      use:focusAndSelect
      onkeydown={handleEditKeydown}
      onblur={() => finishEdit(true)}
    />
  {:else}
    <div class="body">
      <!-- Double-click to edit is a mouse shortcut; keyboard and touch use ⋮ → Edit. -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="text" ondblclick={startEdit}>{todo.text}</span>

      {#if due}
        <span class="due {due.tone}">
          <Icon name={due.tone === 'late' ? 'alert' : 'calendar'} size={13} />
          {due.label}
        </span>
      {/if}
    </div>
  {/if}

  {#if !todo.done}
    <div class="menu-anchor" bind:this={priorityAnchor}>
      <button
        class="priority"
        aria-label="Priority: {PRIORITY_NAMES[todo.priority]}. Change priority"
        aria-haspopup="menu"
        aria-expanded={priorityOpen}
        title="Priority: {PRIORITY_NAMES[todo.priority]}"
        bind:this={priorityButton}
        onclick={() => {
          menuOpen = false;
          priorityOpen = !priorityOpen;
        }}
      >
        <PriorityIcon priority={todo.priority} decorative />
      </button>

      {#if priorityOpen && priorityAnchor}
        <PriorityMenu {todo} anchor={priorityAnchor} onclose={closePriority} />
      {/if}
    </div>
  {/if}

  <div class="menu-anchor" bind:this={menuAnchor}>
    <button
      class="more"
      aria-label="More options"
      aria-haspopup="true"
      aria-expanded={menuOpen}
      bind:this={menuButton}
      onclick={() => {
        priorityOpen = false;
        menuOpen = !menuOpen;
      }}
    >
      <Icon name="more" size={20} />
    </button>

    {#if menuOpen && menuAnchor}
      <TodoMenu {todo} anchor={menuAnchor} onclose={closeMenu} onedit={startEdit} />
    {/if}
  </div>
</div>

<style>
  .item {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 54px;
    padding: 0 4px 0 12px;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
  }

  /* Urgent tasks get the red card. Overdue tasks show a red due line instead (see .due.late). */
  .item.urgent {
    border-color: var(--danger-border);
    background: var(--danger-surface);
  }

  .item.done {
    border-color: var(--border-muted);
    background: var(--surface-muted);
  }

  .check,
  .priority,
  .more {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-radius: var(--radius-sm);
    background: none;
  }

  .check {
    margin-right: -6px;
  }

  .check-ring {
    fill: none;
    stroke: var(--check-ring);
    stroke-width: 2;
  }

  .check:hover .check-ring {
    stroke: var(--accent);
  }

  .check-fill {
    fill: var(--accent);
  }

  .check-mark {
    fill: none;
    stroke: var(--accent-ink);
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 0;
  }

  .text {
    overflow-wrap: anywhere;
    font-weight: 600;
  }

  .done .text {
    color: var(--text-faint);
    text-decoration: line-through;
  }

  .edit {
    flex: 1;
    min-width: 0;
    height: 38px;
    padding: 0 10px;
    border: 1px solid var(--accent);
    border-radius: var(--radius-sm);
    background: var(--bg);
    outline: none;
  }

  /* Due line under the task name: red when late, amber today, mint tomorrow, grey later. */
  .due {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-faint);
  }

  .due.late {
    color: var(--danger-text);
  }

  .due.today {
    color: var(--due-today);
  }

  .due.soon {
    color: var(--accent);
  }

  .priority {
    margin: 0 -8px 0 -6px;
  }

  .more {
    color: var(--icon-muted);
  }

  .priority:hover,
  .priority[aria-expanded='true'],
  .more:hover,
  .more[aria-expanded='true'] {
    background: var(--surface-hover);
    color: var(--text);
  }
</style>
