<script lang="ts">
  import { onMount } from 'svelte';
  import { layout } from '../../lib/stores/layout.svelte';
  import { todos } from '../../lib/stores/todos.svelte';
  import type { Priority, Todo } from '../../lib/types/models';
  import Icon from '../icons/Icon.svelte';
  import BottomSheet from '../layout/BottomSheet.svelte';
  import PriorityIcon from './PriorityIcon.svelte';

  let {
    todo,
    anchor,
    onclose,
  }: {
    todo: Todo;
    /** The element holding the priority button; the list is placed next to it. */
    anchor: HTMLElement;
    onclose: (restoreFocus?: boolean) => void;
  } = $props();

  const PRIORITIES: { value: Priority; label: string }[] = [
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'normal', label: 'Normal' },
  ];

  const GAP = 6;
  const EDGE = 8;

  let menu = $state<HTMLElement>();
  let top = $state(0);
  let left = $state(0);

  // Same placement as the ⋮ menu: below the button, or above when there isn't room.
  onMount(() => {
    if (!menu) return;
    const trigger = anchor.getBoundingClientRect();
    const { width, height } = menu.getBoundingClientRect();

    const below = trigger.bottom + GAP;
    const above = trigger.top - GAP - height;
    top = below + height <= window.innerHeight - EDGE ? below : Math.max(EDGE, above);
    left = Math.max(EDGE, trigger.right - width);

    options()[PRIORITIES.findIndex((p) => p.value === todo.priority)]?.focus();

    const close = () => onclose();
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  });

  function options() {
    return [...(menu?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];
  }

  function handlePointerDown(event: PointerEvent) {
    // On a phone the sheet's dimmed backdrop does the closing.
    if (layout.compact) return;
    if (!anchor.contains(event.target as Node)) onclose();
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onclose(true);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = options();
    const current = items.indexOf(document.activeElement as HTMLElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    items[(current + step + items.length) % items.length]?.focus();
  }

  async function choose(priority: Priority) {
    onclose(true);
    if (priority !== todo.priority) await todos.setPriority(todo, priority);
  }
</script>

<svelte:window onpointerdown={handlePointerDown} onkeydown={handleKeydown} />

{#snippet rows()}
  {#each PRIORITIES as option (option.value)}
    <button
      class="row"
      role="menuitemradio"
      aria-checked={todo.priority === option.value}
      onclick={() => choose(option.value)}
    >
      <PriorityIcon priority={option.value} size={18} decorative />
      <span class="name">{option.label}</span>
      {#if todo.priority === option.value}
        <span class="tick"><Icon name="check-circle" size={16} /></span>
      {/if}
    </button>
  {/each}
{/snippet}

{#if layout.compact}
  <BottomSheet label="Priority" onclose={() => onclose()}>
    <p class="sheet-title">Priority</p>
    <div class="sheet-rows" role="menu" aria-label="Priority">{@render rows()}</div>
  </BottomSheet>
{:else}
  <div
    class="menu"
    role="menu"
    aria-label="Priority"
    bind:this={menu}
    style:top="{top}px"
    style:left="{left}px"
  >
    {@render rows()}
  </div>
{/if}

<style>
  .menu {
    position: fixed;
    z-index: 10;
    width: 170px;
    padding: 6px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  }

  .sheet-title {
    margin: 0 0 8px;
    padding: 0 4px;
    font-size: 16px;
    font-weight: 700;
    color: var(--text-strong);
  }

  /* Bigger rows for thumbs inside the bottom sheet. */
  .sheet-rows :global(.row) {
    min-height: 56px;
    gap: 16px;
    font-size: 16px;
    font-weight: 600;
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

  .row:hover,
  .row:focus-visible {
    background: var(--surface-hover);
  }

  .name {
    flex: 1;
  }

  .tick {
    display: flex;
    color: var(--accent);
  }
</style>
