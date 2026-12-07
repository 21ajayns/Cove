<script lang="ts">
  import { clock } from '../../lib/stores/clock.svelte';
  import { todos } from '../../lib/stores/todos.svelte';
  import type { Priority } from '../../lib/types/models';
  import { addDays, formatShortDate } from '../../lib/utils/dates';
  import BottomSheet from '../layout/BottomSheet.svelte';
  import Icon from '../icons/Icon.svelte';
  import PriorityIcon from './PriorityIcon.svelte';

  /** The phone's way to add a task: type it, optionally pick a priority and a due day. */
  let { onclose }: { onclose: () => void } = $props();

  const PRIORITIES: { value: Priority; label: string }[] = [
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
  ];

  let text = $state('');
  let priority = $state<Priority>('normal');
  let dueDate = $state<string | null>(null);

  const tomorrow = $derived(addDays(clock.today, 1));
  // A date picked from the calendar, as opposed to one of the quick choices.
  const custom = $derived(dueDate !== null && dueDate !== clock.today && dueDate !== tomorrow);

  function focusOnOpen(node: HTMLInputElement) {
    node.focus();
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    todos.add(text, { priority, dueDate });
    onclose();
  }
</script>

<BottomSheet label="Add a task" {onclose}>
  <form onsubmit={submit}>
    <input
      class="text"
      bind:value={text}
      use:focusOnOpen
      placeholder="What needs doing?"
      aria-label="Task"
      maxlength="500"
      autocomplete="off"
      enterkeyhint="done"
    />

    <h2>Priority</h2>
    <div class="options">
      {#each PRIORITIES as option (option.value)}
        <button
          type="button"
          class="option"
          aria-pressed={priority === option.value}
          onclick={() => (priority = option.value)}
        >
          <PriorityIcon priority={option.value} size={16} decorative />
          {option.label}
        </button>
      {/each}
    </div>

    <h2>Due</h2>
    <div class="options">
      <button
        type="button"
        class="option"
        aria-pressed={dueDate === null}
        onclick={() => (dueDate = null)}
      >
        None
      </button>
      <button
        type="button"
        class="option"
        aria-pressed={dueDate === clock.today}
        onclick={() => (dueDate = clock.today)}
      >
        Today
      </button>
      <button
        type="button"
        class="option"
        aria-pressed={dueDate === tomorrow}
        onclick={() => (dueDate = tomorrow)}
      >
        Tomorrow
      </button>
      <!-- The date field sits invisibly over this chip, so a tap opens the phone's own calendar. -->
      <label class="option pick" class:on={custom}>
        <Icon name="calendar" size={16} />
        {custom && dueDate ? formatShortDate(dueDate) : 'Pick date'}
        <input
          type="date"
          aria-label="Pick a due date"
          value={dueDate ?? ''}
          onchange={(event) => (dueDate = event.currentTarget.value || null)}
        />
      </label>
    </div>

    <button class="add" type="submit" disabled={!text.trim()}>Add task</button>
  </form>
</BottomSheet>

<style>
  .text {
    display: block;
    width: 100%;
    height: 52px;
    margin-bottom: 14px;
    padding: 0 14px;
    border: 1px solid var(--accent);
    border-radius: 13px;
    outline: none;
    background: var(--bg);
    font-size: 16px;
  }

  .text::placeholder {
    color: var(--text-faint);
  }

  h2 {
    margin: 0 0 6px;
    padding: 0 4px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-faint);
  }

  .options {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 14px;
  }

  .option {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 40px;
    padding: 0 14px;
    border: 1px solid var(--border-strong);
    border-radius: 20px;
    background: var(--surface);
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
  }

  .option[aria-pressed='true'],
  .option.on {
    border-color: var(--accent);
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    color: var(--text);
  }

  .pick input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
  }

  .add {
    width: 100%;
    height: 50px;
    border: none;
    border-radius: 14px;
    background: var(--accent);
    color: var(--accent-ink);
    font-size: 16px;
    font-weight: 700;
  }

  .add:disabled {
    opacity: 0.4;
  }
</style>
