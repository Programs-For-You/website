<script>
  import { cn } from '#lib/cn.js';
  /** The page column: up to 1120px wide (Apple's content width) with a gutter. narrow = a ~760px reading column. */
  let { narrow = false, class: cls = '', children, ...rest } = $props();
</script>

<div class={cn('mx-auto w-full px-gutter', narrow ? 'max-w-[calc(760px+2*var(--gutter))]' : 'max-w-[calc(1120px+2*var(--gutter))]', cls)} {...rest}>
  {@render children?.()}
</div>
