<script lang="ts">
  import { clock } from '../../lib/stores/clock.svelte';
  import { layout } from '../../lib/stores/layout.svelte';
  import { todos } from '../../lib/stores/todos.svelte';
  import { formatLongDate } from '../../lib/utils/dates';
  import Icon from '../icons/Icon.svelte';

  const total = $derived(todos.today.length);
  const completed = $derived(todos.completedToday);
  const percent = $derived(total === 0 ? 0 : Math.round((completed / total) * 100));
</script>

{#if layout.compact}
  {#if total > 0}
    <p class="summary">
      <span><strong>{completed} of {total}</strong> completed</span>
      <span>{percent}%</span>
    </p>
  {/if}
{:else}
  <header class="header">
    <div class="titles">
      <h1>Today</h1>
      <p class="date">
        <Icon name="calendar" size={18} />
        {formatLongDate(clock.now)}
      </p>
    </div>

    {#if total > 0}
      <p class="count">
        <Icon name="check-circle" size={20} />
        {completed} of {total} completed
      </p>
    {/if}
  </header>
{/if}

<!-- On a phone the "N of M completed" line says it already, so the bar is left out. -->
{#if !layout.compact}
  <div
    class="progress"
    role="progressbar"
    aria-label="Tasks completed today"
    aria-valuemin={0}
    aria-valuemax={total}
    aria-valuenow={completed}
  >
    <div class="fill" style:width="{percent}%"></div>
  </div>
{/if}

<style>
  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px 16px;
  }

  .titles {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 40px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }

  .date,
  .count {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
  }

  .date {
    color: var(--text-muted);
  }

  .count {
    margin-bottom: 4px;
    color: var(--accent);
  }

  .summary {
    display: flex;
    justify-content: space-between;
    margin: 0 0 12px;
    font-size: 12.5px;
    color: var(--text-muted);
  }

  .summary strong {
    font-weight: 600;
    color: var(--text);
  }

  .progress {
    height: 6px;
    margin: 20px 0 24px;
    border-radius: 3px;
    background: var(--progress-track);
    overflow: hidden;
  }

  .fill {
    height: 100%;
    border-radius: 3px;
    background: var(--accent);
    transition: width 300ms ease;
  }
</style>
