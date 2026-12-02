<script>
  import { cn } from '#lib/cn.js';
  /** A round profile picture (the Google photo), or the person's initials if there isn't one or it fails to load. */
  let { src = null, name = '', class: cls = 'size-10' } = $props();
  let broken = $state(false);
  const initials = $derived(name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?');
</script>

{#if src && !broken}
  <img {src} alt="" referrerpolicy="no-referrer" class={cn('flex-none rounded-full object-cover ring-2 ring-white/10', cls)} onerror={() => (broken = true)}>
{:else}
  <span class={cn('grid flex-none place-items-center rounded-full bg-[linear-gradient(135deg,#34d27b,#139a52)] text-[.8rem] font-bold text-on-ink ring-2 ring-white/10', cls)} aria-hidden="true">{initials}</span>
{/if}
