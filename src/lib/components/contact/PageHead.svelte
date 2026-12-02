<script>
  import Container from '#lib/components/Container.svelte';
  import Eyebrow from '#lib/components/Eyebrow.svelte';
  import Lead from '#lib/components/Lead.svelte';
  /**
   * The top band of the plain pages (contact, apply, account, install, brand, legal): eyebrow, h1, lead.
   * center = centered text. narrow = the ~860px reading column (match the content below it). children go under the lead.
   */
  let { eyebrow, title, lead = '', center = false, narrow = false, children } = $props();
</script>

<section class="pt-16 pb-7">
  <Container {narrow} class={center ? 'flex flex-col items-center text-center' : ''}>
    <Eyebrow>{eyebrow}</Eyebrow>
    <h1>{title}</h1>
    {#if lead}<Lead {center} class={center ? 'mx-auto mb-0' : 'm-0'}>{lead}</Lead>{/if}
    {@render children?.()}
  </Container>
</section>
