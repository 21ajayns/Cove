<script lang="ts">
  import { onDestroy } from 'svelte';
  import { copyToClipboard } from '../../lib/utils/clipboard';
  import Icon from '../icons/Icon.svelte';

  /** `icon` is a small icon-only button for inline code; `text` shows "Copy" for code blocks. */
  let { text, variant = 'icon' }: { text: string; variant?: 'icon' | 'text' } = $props();

  let state = $state<'idle' | 'done' | 'failed'>('idle');
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy() {
    state = (await copyToClipboard(text)) ? 'done' : 'failed';
    clearTimeout(timer);
    timer = setTimeout(() => (state = 'idle'), 1400);
  }

  const label = $derived(
    state === 'done' ? 'Copied' : state === 'failed' ? "Couldn't copy" : 'Copy',
  );

  onDestroy(() => clearTimeout(timer));
</script>

<button
  class="copy {variant}"
  class:done={state === 'done'}
  class:failed={state === 'failed'}
  type="button"
  aria-label={variant === 'icon' ? `${label} code` : undefined}
  title={variant === 'icon' ? label : undefined}
  onclick={copy}
>
  <Icon name={state === 'done' ? 'check' : 'copy'} size={variant === 'icon' ? 15 : 16} />
  {#if variant === 'text'}<span>{label}</span>{/if}
</button>

<style>
  .copy {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: none;
    background: none;
    color: var(--accent);
  }

  .copy:hover {
    background: color-mix(in srgb, var(--accent) 20%, transparent);
  }

  .icon {
    flex: none;
    width: 28px;
    height: 28px;
    border-radius: 7px;
  }

  .text {
    min-height: 32px;
    padding: 0 10px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 600;
  }

  /* Thumb-sized on a phone. */
  @media (max-width: 760px) {
    .icon {
      width: 36px;
      height: 34px;
    }

    .text {
      min-height: 40px;
      padding: 0 12px;
    }
  }

  .done {
    color: var(--success);
  }

  .failed {
    color: var(--danger-text);
  }
</style>
