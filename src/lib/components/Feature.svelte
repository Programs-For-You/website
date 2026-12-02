<script>
  import { cn } from '#lib/cn.js';
  /** A rounded tile with a brand-tinted icon, a title and a sentence. Pass the <svg> through the `icon` snippet. */
  let { title, icon, class: cls = '', children } = $props();
</script>

<div class={cn('rounded-card-lg bg-surface p-7 desktop:p-9', cls)} data-reveal>
  <div class="mb-7 grid size-12 place-items-center rounded-full bg-accent-soft text-accent [&_svg]:size-6">{@render icon?.()}</div>
  <h3 class="mb-2">{title}</h3>
  <div class="text-body text-muted [&_p]:m-0">{@render children?.()}</div>
</div>
