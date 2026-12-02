// Shared bits for the admin dashboard.
export const card = 'glass p-6'; // a floating glass panel (app.css → Spatial UI)

export const ROLE_LABEL = { admin1: 'Admin 1', admin2: 'Admin 2' };

// created_at is stored as UTC "YYYY-MM-DD HH:MM:SS"; show it in Eastern time, like the dashboard's days.
export const when = (s) => new Date(s.replace(' ', 'T') + 'Z').toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/New_York' }) + ' ET';

// ---------- Overview numbers ----------
/** 1,284 / 12.9K / 4.2M */
export const compact = (n) => (Math.abs(n) < 10_000 ? Math.round(n).toLocaleString('en-US') : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n));
export const total = (a) => a.reduce((s, v) => s + v, 0);
/** "Nov 29" from YYYY-MM-DD (read as UTC, so the label matches the stored day). */
export const shortDay = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
/** Change vs the previous period as a whole percent, or null when there's nothing to compare against. */
export const change = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 100) : null);
/** Splits a 2n series into { now, before } halves. */
export const halves = (a) => ({ before: a.slice(0, a.length / 2), now: a.slice(a.length / 2) });
