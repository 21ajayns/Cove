<script lang="ts">
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';
  import Banner from './components/layout/Banner.svelte';
  import Fab from './components/layout/Fab.svelte';
  import ImagePanel from './components/layout/ImagePanel.svelte';
  import ScreenTabs from './components/layout/ScreenTabs.svelte';
  import NotesView from './components/notes/NotesView.svelte';
  import AddTaskSheet from './components/todos/AddTaskSheet.svelte';
  import TodoView from './components/todos/TodoView.svelte';
  import { layout } from './lib/stores/layout.svelte';
  import { nav } from './lib/stores/nav.svelte';
  import { notes } from './lib/stores/notes.svelte';
  import { todos } from './lib/stores/todos.svelte';
  import { portraits } from './lib/utils/portraits';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const switchLabel = $derived(nav.screen === 'todos' ? 'Show notes' : 'Show tasks');

  // On a phone the picture and the add button stay where they are when the screen changes;
  // only the content below slides. They are hidden while a note is open, to give it the whole screen.
  const showChrome = $derived(layout.compact && !(nav.screen === 'notes' && notes.mode !== 'list'));
  let addingTask = $state(false);

  function add() {
    if (nav.screen === 'todos') addingTask = true;
    else notes.startNew();
  }

  onMount(() => {
    todos.load();
    notes.load();
  });
</script>

<div class="app">
  {#if !layout.compact}
    <ImagePanel {portraits} active={nav.screen} label={switchLabel} onclick={() => nav.toggle()} />
  {/if}
  <main class="content">
    {#if !layout.compact}<ScreenTabs />{/if}
    {#if showChrome}<Banner />{/if}
    <div class="screen">
      <!-- The new screen slides in from the side it sits on in the tabs (Notes from the right). -->
      {#key nav.screen}
        <div
          class="slot"
          in:fly={{ x: nav.screen === 'notes' ? 28 : -28, duration: reduceMotion ? 0 : 280 }}
        >
          {#if nav.screen === 'todos'}
            <TodoView />
          {:else}
            <NotesView />
          {/if}
        </div>
      {/key}
    </div>
  </main>
  {#if showChrome}
    <Fab label={nav.screen === 'todos' ? 'Add task' : 'New note'} onclick={add} />
  {/if}
  {#if addingTask}<AddTaskSheet onclose={() => (addingTask = false)} />{/if}
</div>

<style>
  .app {
    height: 100%;
    display: flex;
    gap: 8px;
    padding: 12px;
  }

  .content {
    flex: 1;
    min-width: 0;
    max-width: 880px;
    /* Centred in the space beside the image. */
    margin-inline: auto;
    padding: 24px 36px 24px;
    display: flex;
    flex-direction: column;
  }

  .screen {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-x: clip;
  }

  .slot {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  /* Phones and narrow windows */
  @media (max-width: 760px) {
    .app {
      flex-direction: column;
      gap: 0;
      padding: env(safe-area-inset-top) 0 0;
    }

    .content {
      width: 100%;
      padding: 0 14px env(safe-area-inset-bottom);
    }
  }
</style>
