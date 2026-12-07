<script lang="ts">
  import type { Priority } from '../../lib/types/models';

  let {
    priority,
    size = 20,
    decorative = false,
  }: { priority: Priority; size?: number; decorative?: boolean } = $props();

  const LABELS: Record<Priority, string> = {
    urgent: 'Urgent priority',
    high: 'High priority',
    normal: 'Normal priority',
  };
</script>

<svg
  class="priority {priority}"
  width={size}
  height={size}
  viewBox="0 0 20 20"
  role={decorative ? undefined : 'img'}
  aria-label={decorative ? undefined : LABELS[priority]}
  aria-hidden={decorative ? 'true' : undefined}
>
  {#if priority === 'urgent'}
    <path d="M5 8l5-4.5L15 8M5 12l5-4.5 5 4.5M5 16l5-4.5 5 4.5" />
  {:else if priority === 'high'}
    <path d="M5 10l5-4.5 5 4.5M5 14l5-4.5 5 4.5" />
  {:else}
    <path d="M5 12.5l5-4.5 5 4.5" />
  {/if}
</svg>

<style>
  .priority {
    flex-shrink: 0;
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .urgent {
    stroke: var(--priority-urgent);
  }

  .high {
    stroke: var(--priority-high);
  }

  .normal {
    stroke: var(--priority-normal);
  }
</style>
