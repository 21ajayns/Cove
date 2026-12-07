<script lang="ts">
  import type { Screen } from '../../lib/types/models';
  import type { Portrait } from '../../lib/utils/portraits';

  /**
   * The portrait beside the content. Every screen's image sits in the panel and the active one
   * fades in over the others. Clicking the panel runs `onclick` (used to switch screen).
   */
  let {
    portraits,
    active,
    label,
    onclick,
  }: {
    portraits: Record<Screen, Portrait>;
    active: Screen;
    label: string;
    onclick: () => void;
  } = $props();
</script>

<button class="panel" type="button" aria-label={label} title={label} {onclick}>
  {#each Object.entries(portraits) as [screen, portrait] (screen)}
    <img
      src={portrait.src}
      alt={screen === active ? portrait.alt : ''}
      class:active={screen === active}
    />
  {/each}
</button>

<style>
  .panel {
    position: relative;
    flex: 0 0 clamp(250px, 26vw, 400px);
    padding: 0;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--surface);
    overflow: hidden;
    cursor: pointer;
  }

  .panel:hover {
    border-color: var(--border-strong);
  }

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    /* When the panel is wide the top and bottom get trimmed; keep the desk in view. */
    object-position: center 60%;
    opacity: 0;
    transform: scale(1.04);
    transition:
      opacity 450ms ease,
      transform 700ms ease;
  }

  img.active {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      transition: none;
    }
  }

  /* Phones and narrow windows: the list gets the full width. */
  @media (max-width: 760px) {
    .panel {
      display: none;
    }
  }
</style>
