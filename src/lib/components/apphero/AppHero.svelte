<script>
  import StatusBadge from '#lib/components/StatusBadge.svelte';
  import Showcase from '#lib/components/Showcase.svelte';
  import Container from '#lib/components/Container.svelte';
  import { lines, zoomIn } from '#lib/motion/actions.js';
  /**
   * The dark top band (it slides up under the frosted nav) shared by the Email Assistant, Screen Assistant and TI-84 Evo Games pages.
   * Props: icon (image url), title, statusId (app/game id for the badge), howHref (adds the "How to use it →" link),
   * req (the small requirements line), center (Showcase content centered).
   * Snippets: children = the lead text (inline content), actions = the buttons, visual = the picture on the right.
   */
  let { icon, title, statusId, howHref = '', req, children, actions, visual } = $props();
</script>

<section class="theme-dark -mt-12 pt-[clamp(112px,11vw,160px)] pb-[clamp(64px,8vw,120px)]">
  <Container class="grid grid-cols-2 items-center gap-14 max-[900px]:grid-cols-1 max-[900px]:gap-9">
    <div>
      <img class="size-[84px] flex-none rounded-[21px]" src={icon} alt="" width="84" height="84" data-reveal>
      <h1 class="mt-6 text-[clamp(2.75rem,1.8rem+3.6vw,4.5rem)] tracking-[-.035em]" data-lines use:lines>{title}</h1>
      <p class="mb-5 max-w-[560px] text-lead text-muted" data-reveal>{@render children?.()}</p>
      <StatusBadge id={statusId} />
      <div class="mt-8 flex flex-wrap items-center gap-3 max-[480px]:[&>*]:w-full" data-reveal>{@render actions?.()}</div>
      {#if howHref}<p class="mt-4 mb-0"><a class="text-accent" href={howHref}>How to use it ›</a></p>{/if}
      <p class="mt-4 mb-0 text-[.8125rem] text-faint">{req}</p>
    </div>
    <div use:zoomIn={{ tilt: 14 }}><Showcase center>{@render visual?.()}</Showcase></div>
  </Container>
</section>
