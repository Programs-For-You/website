<script>
  import Container from '#lib/components/Container.svelte';
  import Eyebrow from '#lib/components/Eyebrow.svelte';
  import Lead from '#lib/components/Lead.svelte';
  /**
   * The top band of the plain pages (contact, apply, account, install, brand, legal): label, h1, lead.
   * center = centered text. narrow = the reading column (match the content below it). children go under the lead.
   */
  let { eyebrow, title, lead = '', center = false, narrow = false, children } = $props();
</script>

<section class="pt-[clamp(48px,6vw,96px)] pb-[clamp(28px,3vw,44px)]">
  <Container {narrow} class={center ? 'flex flex-col items-center text-center' : ''}>
    {#if eyebrow}<Eyebrow class="mb-3">{eyebrow}</Eyebrow>{/if}
    <h1 class="text-[clamp(2.5rem,1.7rem+3.2vw,4rem)] tracking-[-.035em]">{title}</h1>
    {#if lead}<Lead {center} class={center ? 'mx-auto mb-0' : 'm-0'}>{lead}</Lead>{/if}
    {@render children?.()}
  </Container>
</section>
