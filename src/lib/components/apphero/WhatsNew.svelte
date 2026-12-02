<script>
  import Section from '#lib/components/Section.svelte';
  import Badge from '#lib/components/Badge.svelte';
  import Eyebrow from '#lib/components/Eyebrow.svelte';
  import Icon from './Icon.svelte';
  import { APPS } from '#lib/config.js';
  /** The "What's new on Mac" band, from the app's history in config.js. An entry's optional `label` replaces "Version x.y.z". */
  let { id } = $props();
  const history = $derived(APPS.find((a) => a.id === id)?.history ?? []);
  const row = 'mb-2 grid grid-cols-[92px_minmax(0,1fr)] items-baseline gap-3 text-muted last:mb-0 max-[480px]:grid-cols-1 max-[480px]:gap-0.5';
  const tag = 'inline-flex items-center gap-[5px] text-[.8rem] font-bold [&_svg]:size-[15px]';
</script>

<Section soft narrow id="updates">
  <div class="mb-11">
    <Eyebrow class="mb-3">Updates</Eyebrow>
    <h2 class="text-heading">What’s new on Mac.</h2>
    <p class="text-muted">Click Check for Updates in the app to get the newest version. Here’s what recent updates fixed and added.</p>
  </div>
  <div class="grid gap-3.5">
    {#each history as h, i}
      <article class="rounded-card-lg bg-surface px-6 py-6" data-reveal>
        <h3 class="mb-2.5 flex items-center gap-2.5 text-[1.05rem]">{h.label ?? `Version ${h.version}`} {#if i === 0}<Badge tone="ok" class="h-[22px] text-[.74rem]">Newest</Badge>{/if}</h3>
        {#if h.fixed}<p class={row}><span class="{tag} text-warn"><Icon name="fixed" class="size-5" /> Fixed</span><span>{h.fixed}</span></p>{/if}
        {#if h.added}<p class={row}><span class="{tag} text-accent"><Icon name="added" class="size-5" /> Added</span><span>{h.added}</span></p>{/if}
      </article>
    {/each}
  </div>
</Section>
