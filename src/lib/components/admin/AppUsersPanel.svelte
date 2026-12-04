<script>
  import { when } from '#lib/admin.js';
  /** People signed in to the Programs For You app (Mac and Windows) with Google, from the app_users table. */
  let { stats = { total: 0, active7: 0, active30: 0, new7: 0 }, users = [], full = false } = $props();
  const tiles = $derived([
    ['Signed-in users', stats.total],
    ['Active in the last 7 days', stats.active7],
    ['Active in the last 30 days', stats.active30],
    ['New in the last 7 days', stats.new7]
  ]);
</script>

<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
  {#each tiles as [label, n] (label)}
    <div class="rounded-[14px] border border-border bg-surface p-5">
      <p class="m-0 font-mono text-mono uppercase text-muted">{label}</p>
      <p class="m-0 text-[2.4rem] font-semibold leading-tight">{n.toLocaleString()}</p>
    </div>
  {/each}
</div>
<p class="mt-3 text-[.85rem] text-faint">Signing in is optional in the app (the Sign in with Google tab at the bottom of its sidebar), so this counts people who chose to sign in. “Active” means the app talked to the site then.</p>

{#if full}
  <ul class="mt-4 flex list-none flex-col gap-2 p-0">
    {#each users as u (u.id)}
      <li class="flex items-center justify-between gap-4 rounded-[12px] border border-border px-4 py-3">
        <span class="min-w-0">
          <span class="block font-semibold">{u.name}</span>
          <span class="block break-all text-[.85rem] text-muted">{u.email}</span>
        </span>
        <span class="flex-none text-right text-[.78rem] text-faint">
          <span class="block">joined {when(u.created_at)}</span>
          <span class="block">last seen {when(u.last_seen_at)}</span>
          {#if u.has_setup}<span class="block">school saved</span>{/if}
        </span>
      </li>
    {:else}
      <li class="text-muted">No one has signed in to the app yet.</li>
    {/each}
  </ul>
{/if}
