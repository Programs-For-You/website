<script>
  import Eyebrow from './Eyebrow.svelte';
  import Lead from './Lead.svelte';
  import { lines } from '#lib/motion/actions.js';
  /**
   * The top of a plain page, Apple-style: label, a big bold headline that rises line by line, and the intro.
   * Put extra content (stats, buttons) inside as children; it goes under the intro.
   * center = one centered column (the Team and Volunteers pages).
   */
  let { eyebrow = '', title, lead = '', center = false, children } = $props();
  const h1 = 'mb-0 text-[clamp(2.75rem,1.6rem+4.6vw,5rem)] leading-[1.05] tracking-[-.035em]';
</script>

<section class="pt-[clamp(56px,7vw,112px)] pb-[clamp(40px,5vw,72px)]">
  <div class="mx-auto flex w-full max-w-[calc(1120px+2*var(--gutter))] flex-col gap-5 px-gutter {center ? 'items-center text-center' : 'items-start'}">
    {#if eyebrow}<Eyebrow>{eyebrow}</Eyebrow>{/if}
    <h1 class="{h1} {center ? 'max-w-[18ch]' : 'max-w-[20ch]'}" data-lines use:lines>{title}</h1>
    {#if lead}<Lead {center} class="mt-1 mb-0" data-reveal>{lead}</Lead>{/if}
    {@render children?.()}
  </div>
</section>
