<script lang="ts">
  import { parseLines, splitBlocks, splitInline } from '../../lib/utils/noteText';
  import { openLink } from '../../lib/utils/openLink';
  import Icon from '../icons/Icon.svelte';
  import CopyButton from './CopyButton.svelte';

  /** A note's text, with code marks shown as code and a copy button beside each piece. */
  let { body }: { body: string } = $props();

  const segments = $derived(splitBlocks(body));
</script>

{#snippet link(label: string, url: string)}
  <span class="lk">
    <a
      href={url}
      title={url}
      onclick={(event) => {
        event.preventDefault();
        openLink(url);
      }}
    >
      <span>{label}</span><Icon name="external" size={14} />
    </a><CopyButton text={url} />
  </span>
{/snippet}

<div class="body">
  {#each segments as segment}
    {#if segment.kind === 'code'}
      <div class="block">
        <div class="bar">
          <span>Code</span>
          <CopyButton text={segment.text} variant="text" />
        </div>
        <pre><code>{segment.text}</code></pre>
      </div>
    {:else}
      {#each parseLines(segment.text) as line}
        {#if line.kind === 'gap'}
          <p class="gap"></p>
        {:else if line.kind === 'heading'}
          <h3 class="heading"><span>{line.text}</span></h3>
        {:else if line.kind === 'row'}
          <div class="row">
            <span class="name">{line.name}</span>
            {#if line.url}
              {@render link(line.value, line.url)}
            {:else}
              <span class="chip">
                <code title={line.value}>{line.value}</code><CopyButton text={line.value} />
              </span>
            {/if}
          </div>
        {:else}
          <p>
            {#each splitInline(line.text) as part}
              {#if part.url}
                {@render link(part.text, part.url)}
              {:else if part.code}
                <span class="chip"><code>{part.text}</code><CopyButton text={part.text} /></span>
              {:else}
                {part.text}
              {/if}
            {/each}
          </p>
        {/if}
      {/each}
    {/if}
  {/each}
</div>

<style>
  p {
    margin: 0 0 10px;
    font-size: 16px;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .gap {
    height: 8px;
    margin: 0;
  }

  /* ## Title: small capital letters with a line running to the right. */
  .heading {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 20px 0 12px;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent);
  }

  .heading::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border-strong);
  }

  /* Name :: value: the name on the left, the value as a chip on the right. */
  .row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 0 8px;
  }

  .name {
    flex: none;
    width: 160px;
    line-height: 1.5;
    color: var(--text-muted);
    overflow-wrap: anywhere;
  }

  .row .chip {
    min-width: 0;
    max-width: 100%;
    margin: 0;
  }

  /* A long value stays on one line and ends in "…". Copy still copies all of it. */
  .row .chip code {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    overflow-wrap: normal;
    text-overflow: ellipsis;
  }

  @media (max-width: 760px) {
    .row {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      margin-bottom: 12px;
    }

    .name {
      width: auto;
    }
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin: 0 1px;
    padding-right: 3px;
    border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    border-radius: 8px;
    background: color-mix(in srgb, var(--accent) 13%, transparent);
  }

  .chip code {
    padding: 1px 4px 1px 9px;
    font: 500 14px/1.6 var(--font-mono);
    color: var(--code-text);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  /* A link: lavender words with a thin line under them, an arrow, and a copy button. */
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    max-width: 100%;
    vertical-align: bottom;
  }

  .lk a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    border-bottom: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
    color: var(--accent);
    font-weight: 600;
    text-decoration: none;
  }

  .lk a:hover {
    border-bottom-color: var(--accent);
  }

  .lk a span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .lk a :global(svg) {
    flex: none;
  }

  .row .lk {
    min-width: 0;
  }

  .block {
    margin: 6px 0 14px;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    background: var(--surface-muted);
    overflow: hidden;
  }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 8px 4px 14px;
    border-bottom: 1px solid var(--border);
    background: var(--surface);
    font-size: 12px;
    font-weight: 600;
    color: var(--text-faint);
  }

  pre {
    margin: 0;
    padding: 12px 16px;
    overflow-x: auto;
    font: 400 14px/1.65 var(--font-mono);
    color: var(--code-text);
  }
</style>
