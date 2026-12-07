<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { registerBack } from '../../lib/utils/backButton';

  /** A panel that slides up from the bottom of the screen: the phone's version of a pop-up menu. */
  let { label, onclose, children }: { label: string; onclose: () => void; children: Snippet } =
    $props();

  // Moved to <body> so a transform on a parent (the screen slide) cannot shift it.
  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    return { destroy: () => node.remove() };
  }

  // The phone's back button closes the sheet.
  onMount(() => registerBack(onclose));
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose()} />

<div class="layer" use:portal>
  <button class="dim" type="button" aria-label="Close" tabindex="-1" onclick={onclose}></button>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={label}>
    <div class="grab"></div>
    {@render children()}
  </div>
</div>

<style>
  .layer {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }

  .dim {
    position: absolute;
    inset: 0;
    border: none;
    background: rgba(6, 5, 10, 0.62);
    animation: fade 180ms ease;
  }

  .sheet {
    position: relative;
    max-height: 90%;
    overflow-y: auto;
    padding: 10px 16px calc(16px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--border-strong);
    border-radius: 24px 24px 0 0;
    background: var(--surface-raised);
    animation: rise 220ms ease;
  }

  .grab {
    width: 36px;
    height: 4px;
    margin: 0 auto 14px;
    border-radius: 2px;
    background: #4a4659;
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }

  @keyframes rise {
    from {
      transform: translateY(100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .dim,
    .sheet {
      animation: none;
    }
  }
</style>
