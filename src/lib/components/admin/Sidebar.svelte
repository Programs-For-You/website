<script>
  import { enhance } from '$app/forms';
  import Button from '#lib/components/admin/AdminButton.svelte';
  import AdminIcon from './AdminIcon.svelte';
  import Avatar from './Avatar.svelte';
  import { cn } from '#lib/cn.js';

  /**
   * Desktop navigation for the admin page, in groups.
   * sections: [{ id, label, icon, group }]. counts: { [id]: number } (shown quietly). alerts: { [id]: number } (things waiting: shown in lime).
   */
  let { sections = [], counts = {}, alerts = {}, active = '', me = null, onselect = () => {}, class: cls = '' } = $props(); // me: { name, email, avatar }

  const groups = $derived([...new Set(sections.map((s) => s.group))].map((g) => ({ name: g, items: sections.filter((s) => s.group === g) })));
  const item = (on) => cn('group flex w-full cursor-pointer items-center gap-3 rounded-[16px] px-3 py-2.5 text-left text-[.92rem] font-medium transition-[background,color,box-shadow] duration-300',
    on ? 'glass-chip text-ink' : 'text-muted hover:bg-white/[.05] hover:text-ink');
</script>

<!-- Pinned to the window: it never moves while the content scrolls; only the menu inside scrolls if it's too tall.
     The page leaves an empty 248px grid column where it sits. -->
<aside class={cn('glass fixed top-5 bottom-5 z-30 flex w-[248px] flex-col gap-4 overflow-hidden p-3', cls)}>
  <a href="/" class="flex items-center gap-2.5 rounded-[16px] px-3 pt-2 pb-1 text-ink no-underline" title="Go to the website">
    <img src="/assets/img/logo.svg" alt="" width="28" height="28" class="size-7 flex-none">
    <span class="leading-tight"><span class="block text-[.95rem] font-semibold">Programs For You</span><span class="block font-mono text-[.66rem] uppercase text-accent">Admin</span></span>
  </a>
  <nav aria-label="Admin sections" class="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1 [scrollbar-width:thin]">
    {#each groups as g (g.name)}
      <div class="flex flex-col gap-0.5">
        {#if g.name}<p class="mt-1 mb-1 px-3 font-mono text-[.7rem] uppercase text-faint">{g.name}</p>{/if}
        {#each g.items as s (s.id)}
          <button type="button" class={item(active === s.id)} aria-current={active === s.id ? 'page' : undefined} onclick={() => onselect(s.id)}>
            <AdminIcon name={s.icon} class={cn('size-[18px] flex-none', active === s.id ? 'text-accent' : 'text-faint group-hover:text-muted')} />
            <span class="flex-1">{s.label}</span>
            {#if alerts[s.id]}
              <span class="rounded-full bg-accent px-2 py-px text-[.72rem] font-bold text-accent-ink" title={`${alerts[s.id]} waiting`}>{alerts[s.id]}</span>
            {:else if counts[s.id] !== undefined}
              <span class="text-[.78rem] tabular-nums text-faint">{counts[s.id]}</span>
            {/if}
          </button>
        {/each}
      </div>
    {/each}
  </nav>
  <div class="flex flex-none flex-col gap-3 border-t border-white/[.08] pt-4 pb-1">
    {#if me}
      <a href="/account" class="glass-chip flex items-center gap-3 rounded-[18px] p-2.5 text-ink no-underline hover:bg-white/[.14]" title="Your account">
        <Avatar src={me.avatar} name={me.name || me.email} class="size-10" />
        <span class="min-w-0 leading-tight">
          <span class="block truncate text-[.92rem] font-semibold">{me.name}</span>
          <span class="block truncate text-[.78rem] text-faint">{me.email}</span>
        </span>
      </a>
    {/if}
    <form method="POST" action="?/logout" use:enhance class="px-1"><Button type="submit" variant="outline" size="sm" block>Log out</Button></form>
  </div>
</aside>
