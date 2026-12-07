<script lang="ts">
  import { todos } from '../../lib/stores/todos.svelte';
  import Icon from '../icons/Icon.svelte';

  let text = $state('');
  let input = $state<HTMLInputElement>();

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const value = text;
    if (!value.trim()) return;
    text = '';
    await todos.add(value);
    input?.focus();
  }
</script>

<form class="add" onsubmit={submit}>
  <button class="plus" type="submit" aria-label="Add task">
    <Icon name="plus" size={20} />
  </button>
  <input
    bind:this={input}
    bind:value={text}
    placeholder="Add something for today…"
    aria-label="Add a task for today"
    maxlength="500"
    autocomplete="off"
  />
  <kbd class="hint">Enter</kbd>
</form>

<style>
  .add {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 60px;
    padding: 0 10px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    background: var(--surface);
  }

  .add:focus-within {
    border-color: var(--accent);
  }

  .plus {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: var(--accent-strong);
    color: #fff;
  }

  .plus:hover {
    background: var(--accent);
    color: var(--accent-ink);
  }

  input {
    flex: 1;
    min-width: 0;
    height: 44px;
    border: none;
    outline: none;
    background: transparent;
    font-size: 16px;
  }

  input::placeholder {
    color: var(--text-faint);
  }

  .hint {
    flex-shrink: 0;
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    background: var(--progress-track);
    color: var(--text-muted);
    font-family: inherit;
    font-size: 13px;
  }

  /* Touch screens have no Enter key hint to show. */
  @media (hover: none) {
    .hint {
      display: none;
    }
  }
</style>
