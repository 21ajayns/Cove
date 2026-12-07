<script lang="ts" module>
  export type IconName =
    | 'alert'
    | 'calendar'
    | 'check'
    | 'check-circle'
    | 'chevron-left'
    | 'chevron-right'
    | 'code'
    | 'copy'
    | 'link'
    | 'external'
    | 'plus'
    | 'more'
    | 'edit'
    | 'trash'
    | 'x';
</script>

<script lang="ts">
  let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 20 20"
  fill="none"
  stroke="currentColor"
  stroke-width="1.6"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === 'alert'}
    <circle cx="10" cy="10" r="8" />
    <path d="M10 6v4.5" />
    <circle cx="10" cy="13.8" r="1" fill="currentColor" stroke="none" />
  {:else if name === 'calendar'}
    <rect x="3" y="4" width="14" height="13" rx="2" />
    <path d="M3 8h14M7 2.5v3M13 2.5v3M6.5 11h1M9.5 11h1M12.5 11h1M6.5 14h1M9.5 14h1" />
  {:else if name === 'check'}
    <path d="M4.5 10.5l3.5 3.5 7.5-8" />
  {:else if name === 'check-circle'}
    <circle cx="10" cy="10" r="8" />
    <path d="M6.5 10.2l2.4 2.4 4.6-5" />
  {:else if name === 'chevron-left'}
    <path d="M12.5 4.5L7 10l5.5 5.5" />
  {:else if name === 'chevron-right'}
    <path d="M7.5 4.5L13 10l-5.5 5.5" />
  {:else if name === 'code'}
    <path d="M7 6l-4 4 4 4M13 6l4 4-4 4" />
  {:else if name === 'copy'}
    <rect x="7" y="7" width="10" height="10" rx="2" />
    <path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
  {:else if name === 'link'}
    <path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1" />
    <path d="M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1" />
  {:else if name === 'external'}
    <path d="M6 14L14 6M7.5 6H14v6.5" />
  {:else if name === 'plus'}
    <path d="M10 4v12M4 10h12" />
  {:else if name === 'more'}
    <circle cx="10" cy="4" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="10" cy="10" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="10" cy="16" r="1.5" fill="currentColor" stroke="none" />
  {:else if name === 'edit'}
    <path d="M12.5 3.5l4 4L7 17H3v-4z" />
  {:else if name === 'trash'}
    <path d="M3.5 5.5h13M8 5.5v-2h4v2M5.5 5.5l.8 11h7.4l.8-11" />
  {:else if name === 'x'}
    <path d="M5 5l10 10M15 5L5 15" />
  {/if}
</svg>
