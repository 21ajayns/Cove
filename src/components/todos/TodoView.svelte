<script lang="ts">
  import { layout } from '../../lib/stores/layout.svelte';
  import { todos } from '../../lib/stores/todos.svelte';
  import TodoForm from './TodoForm.svelte';
  import TodoHeader from './TodoHeader.svelte';
  import TodoItem from './TodoItem.svelte';
</script>

<section class="view" aria-label="Today's tasks">
  <TodoHeader />

  {#if todos.error}
    <div class="error" role="alert">
      <span>Something went wrong: {todos.error}</span>
      <button onclick={() => todos.dismissError()}>Dismiss</button>
    </div>
  {/if}

  {#if todos.status === 'loading'}
    <p class="empty">Loading…</p>
  {:else if todos.status === 'ready'}
    {#if todos.today.length === 0}
      <p class="empty">
        Nothing for today. {layout.compact ? 'Tap + to add a task.' : 'Add a task below.'}
      </p>
    {:else}
      <ul class="list">
        {#each todos.today as todo (todo.id)}
          <li><TodoItem {todo} /></li>
        {/each}
      </ul>
    {/if}
  {:else}
    <p class="empty">Your tasks couldn't be loaded.</p>
  {/if}

  {#if !layout.compact}<TodoForm />{/if}
</section>

<style>
  .view {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .list {
    flex: 1;
    min-height: 0;
    margin: 0 -4px 20px;
    padding: 0 4px;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
  }

  /* On a phone the list runs under the add button, so the last task can scroll clear of it. */
  @media (max-width: 760px) {
    .list {
      margin-bottom: 0;
      padding-bottom: 92px;
    }
  }

  .empty {
    flex: 1;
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
