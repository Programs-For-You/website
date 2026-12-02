<script>
  import Eyebrow from './Eyebrow.svelte';
  import Lead from './Lead.svelte';
  import { cn } from '#lib/cn.js';
  import { lines } from '#lib/motion/actions.js';
  /**
   * The headline group, Apple-style: a small coloured label, a big bold heading and a muted intro, stacked.
   * center = centered.  Extra content (a button) can go inside as children, under the intro.
   * lines = animate the heading line by line when it scrolls into view (default on). (split is kept for old callers.)
   */
  let { eyebrow = '', title, lead = '', center = false, split, lines: animate = true, class: cls = '', children } = $props();
</script>

<div class={cn('mb-[clamp(40px,5vw,72px)] flex max-w-[880px] flex-col items-start gap-4', center && 'mx-auto items-center text-center', cls)}>
  {#if eyebrow}<Eyebrow data-reveal>{eyebrow}</Eyebrow>{/if}
  {#if animate}<h2 class="mb-0 text-heading" data-lines use:lines={{ onScroll: true }}>{title}</h2>{:else}<h2 class="mb-0 text-heading">{title}</h2>{/if}
  {#if lead}<Lead {center} class="mt-2 mb-0" data-reveal>{lead}</Lead>{/if}
  {@render children?.()}
</div>
