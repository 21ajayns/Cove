<script lang="ts">
  import { fade } from 'svelte/transition';
  import { clock } from '../../lib/stores/clock.svelte';
  import { nav } from '../../lib/stores/nav.svelte';
  import { notes } from '../../lib/stores/notes.svelte';
  import { formatLongDate } from '../../lib/utils/dates';
  import { portraits } from '../../lib/utils/portraits';
  import Icon from '../icons/Icon.svelte';

  /**
   * The picture at the top of a phone screen, with the screen's title on it. It stays put when the
   * screen changes: only the picture fades and the words swap. Tapping it switches to the other
   * screen, like the big picture does on a computer.
   */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onTodos = $derived(nav.screen === 'todos');
  const title = $derived(onTodos ? 'Today' : 'Notes');
  const other = $derived(onTodos ? 'Notes' : 'Today');
  const count = $derived(notes.list.length);
  const subtitle = $derived(
    onTodos ? formatLongDate(clock.now) : `${count} ${count === 1 ? 'note' : 'notes'}`,
  );
</script>

<header class="banner">
  {#each Object.entries(portraits) as [screen, portrait] (screen)}
    <img src={portrait.src} alt="" class:active={screen === nav.screen} />
  {/each}
  {#key nav.screen}
    <div class="text" in:fade={{ duration: reduceMotion ? 0 : 250 }}>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  {/key}
  <button
    class="switch"
    type="button"
    aria-label="Show {other.toLowerCase()}"
    onclick={() => nav.toggle()}
  >
    <span class="hint">{other}<Icon name="chevron-right" size={16} /></span>
  </button>
</header>

<style>
  .banner {
    position: relative;
    flex-shrink: 0;
    height: 160px;
    margin: 8px 0 12px;
    border: 1px solid var(--border);
    border-radius: 18px;
    overflow: hidden;
  }

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 58%;
    opacity: 0;
    transition: opacity 450ms ease;
  }

  img.active {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      transition: none;
    }
  }

  /* Darkens the lower part so the title stays readable on any picture. */
  .banner::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(18, 17, 25, 0.05) 25%, rgba(18, 17, 25, 0.82) 100%);
  }

  .text {
    position: absolute;
    left: 16px;
    right: 16px;
    bottom: 11px;
    z-index: 1;
  }

  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }

  p {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: #cfcbe0;
  }

  /* The whole picture is the tap target; the chip only tells you where it goes. */
  .switch {
    position: absolute;
    inset: 0;
    z-index: 2;
    padding: 0;
    border: none;
    background: none;
  }

  .hint {
    position: absolute;
    top: 10px;
    right: 10px;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px 6px 4px 11px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 14px;
    background: rgba(18, 17, 25, 0.62);
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-strong);
    backdrop-filter: blur(6px);
  }

  .switch:active .hint {
    background: rgba(18, 17, 25, 0.82);
  }
</style>
