<script lang="ts">
  import Icon from '../icons/Icon.svelte';

  /** The phone's one bottom control: a round plus, centred at the bottom edge, for adding something. */
  let { label, onclick }: { label: string; onclick: () => void } = $props();
</script>

<button class="add" type="button" aria-label={label} {onclick}>
  <Icon name="plus" size={28} />
</button>

<style>
  .add {
    position: fixed;
    left: 50%;
    bottom: calc(14px + env(safe-area-inset-bottom));
    z-index: 5;
    display: grid;
    place-items: center;
    width: 60px;
    height: 60px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-ink);
    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.55);
    transform: translateX(-50%);
  }

  .add:active {
    background: var(--accent-hover);
  }
</style>
