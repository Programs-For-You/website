<script>
  import Button from '#lib/components/Button.svelte';
  import Icon from './Icon.svelte';
  import Container from '#lib/components/Container.svelte';
  import { lines } from '#lib/motion/actions.js';
  import AgreeBox from '#lib/components/AgreeBox.svelte';
  import { gate } from '#lib/agree.svelte.js';
  /** Repeat download call-to-action at the bottom of a project page. buttons: [{ href, label }] (download: true makes the link a file download). */
  let { title, text = '', buttons = [], note = '' } = $props();
  const anyFile = $derived(buttons.some((b) => b.download));
</script>

<section class="theme-dark section-y" id="download">
  <Container class="max-w-[calc(780px+2*var(--gutter))]">
    <div class="text-center">
      <h2 class="mx-auto mb-4 max-w-[16ch] text-heading" data-lines use:lines={{ onScroll: true }}>{title}</h2>
      {#if text}<p class="mx-auto mb-8 max-w-[560px] text-lead text-muted" data-reveal>{text}</p>{/if}
      {#if anyFile}<AgreeBox class="mx-auto mb-5 max-w-[520px]" />{/if}
      <div class="flex flex-wrap items-center justify-center gap-3" data-reveal>
        {#each buttons as b, i}
          <Button href={b.href} download={b.download} onclick={b.download ? gate : undefined} variant={i === 0 ? 'primary' : 'ghost'} size="lg"><Icon name="download" class="size-[18px]" /> {b.label}</Button>
        {/each}
      </div>
      {#if note}<p class="mt-5 mb-0 text-[.8125rem] text-faint">{note}</p>{/if}
    </div>
  </Container>
</section>
