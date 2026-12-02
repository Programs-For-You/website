<script>
  /** Line icons for the admin sidebar (24px grid, 1.8 stroke, like the rest of the site's icons). */
  let { name, class: cls = 'size-[18px]' } = $props();
  const P = {
    overview: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    messages: '<path d="M4 5h16v11H8l-4 4z"/>',
    applications: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    downloads: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    newsletter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    team: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 14.3c1.8.8 3 2.6 3 4.7"/>',
    volunteers: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    accounts: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };
</script>

<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class={cls} aria-hidden="true">{@html P[name] ?? ''}</svg>
