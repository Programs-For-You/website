// Server-only: numbers for the admin Overview.
//  - Site traffic comes from Cloudflare's GraphQL Analytics API (what Cloudflare already sees at the edge; no script on the
//    pages, no cookies). Needs the CF_ZONE_ID and CF_API_TOKEN secrets (token permission: Zone → Analytics → Read).
//    The zone covers every host on programsforyou.com, so the preview site's traffic is included.
//  - Downloads, signups, messages, applications and access requests are counted per day from D1.
import { env } from 'cloudflare:workers';
import { getDb } from '#lib/server.js';

export const RANGES = [7, 30, 90];
// Days are Eastern time (New York, with daylight saving). Stored timestamps are UTC; they're bucketed here.
export const TZ = 'America/New_York';
const DAY = 864e5;
const tzDay = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
/** The Eastern-time date (YYYY-MM-DD) of a moment: a ms timestamp, or a stored UTC "YYYY-MM-DD HH:MM:SS". */
export const easternDay = (t = Date.now()) => tzDay.format(typeof t === 'string' ? new Date(t.replace(' ', 'T') + 'Z') : t);

/** The last `n` Eastern days as YYYY-MM-DD, oldest first, ending today. */
export function dayList(n) {
  const today = Date.parse(easternDay() + 'T12:00:00Z'); // noon, so stepping by 24h never skips or repeats a date
  return Array.from({ length: n }, (_, i) => new Date(today - (n - 1 - i) * DAY).toISOString().slice(0, 10));
}

/** { day: count } rows → an array of counts lined up with `days` (missing days are 0). */
const align = (days, rows) => {
  const m = new Map(rows.map((r) => [r.day, r.n]));
  return days.map((d) => m.get(d) ?? 0);
};

// ---------- D1 ----------
async function perDay(sql, since) {
  return (await getDb().prepare(sql).bind(since).all()).results;
}

/** Timestamps (UTC) since `since` → [{ day, n }] by Eastern day. Starts a day early in UTC so the first Eastern day is whole. */
async function countByDay(table, since, where = '') {
  const from = new Date(Date.parse(since + 'T00:00:00Z') - DAY).toISOString().slice(0, 10);
  const { results } = await getDb().prepare(`SELECT created_at FROM ${table} WHERE created_at >= ?${where}`).bind(from).all();
  const m = new Map();
  for (const r of results) { const d = easternDay(r.created_at); m.set(d, (m.get(d) ?? 0) + 1); }
  return [...m].map(([day, n]) => ({ day, n }));
}

/** Daily counts for the last 2n days (this period + the one before, for the "vs previous" deltas). */
export async function siteCounts(n) {
  const days = dayList(2 * n);
  const since = days[0];
  const [subs, unsubs, tickets, apps, requests, dl, dlFiles] = await Promise.all([
    countByDay('subscribers', since),
    countByDay('subscribers', since, ' AND unsubscribed = 1'),
    countByDay('tickets', since),
    countByDay('applications', since),
    countByDay('access_requests', since),
    perDay('SELECT day, SUM(count) AS n FROM download_days WHERE day >= ? GROUP BY day', since),
    perDay('SELECT file, SUM(count) AS n FROM download_days WHERE day >= ? GROUP BY file ORDER BY n DESC', days[n])
  ]);
  return {
    days,
    signups: align(days, subs),
    unsubscribed: align(days, unsubs),
    messages: align(days, tickets),
    applications: align(days, apps),
    requests: align(days, requests),
    downloads: align(days, dl),
    downloadFiles: dlFiles.map((r) => ({ label: r.file, value: r.n }))
  };
}

// ---------- Cloudflare ----------
const QUERY = `query ($zone: String!, $since: Date!, $until: Date!) {
  viewer { zones(filter: { zoneTag: $zone }) {
    httpRequests1dGroups(limit: 200, filter: { date_geq: $since, date_leq: $until }, orderBy: [date_ASC]) {
      dimensions { date }
      sum { requests pageViews bytes threats countryMap { clientCountryName requests } }
      uniq { uniques }
    }
  } }
}`;

const cache = new Map(); // per Worker instance: { at, value }, so flipping tabs doesn't hit the API every time
const TTL = 5 * 60e3;

export const trafficOn = () => Boolean(env.CF_ZONE_ID && env.CF_API_TOKEN);

/**
 * Cloudflare traffic for the last 2n days. (Cloudflare's daily groups are UTC days; they're lined up with the Eastern
 * dates by name, so a day here can be off by a few evening hours.) (this period + the previous one).
 * Returns { visitors, pageViews, requests, threats: number[] aligned to days, countries: [{label, value}] for the last n days }
 * or { error } with a message to show. Cloudflare's daily numbers lag a little; today is partial.
 */
export async function traffic(n) {
  if (!trafficOn()) return { error: 'off' };
  const hit = cache.get(n);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const days = dayList(2 * n);
  let value;
  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.CF_API_TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({ query: QUERY, variables: { zone: env.CF_ZONE_ID, since: days[0], until: days.at(-1) } })
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.errors?.length) throw new Error(body.errors?.[0]?.message ?? `Cloudflare said ${res.status}`);
    const groups = body.data?.viewer?.zones?.[0]?.httpRequests1dGroups;
    if (!groups) throw new Error('No zone found. Check CF_ZONE_ID.');
    const byDay = new Map(groups.map((g) => [g.dimensions.date, g]));
    const pick = (f) => days.map((d) => (byDay.has(d) ? f(byDay.get(d)) : 0));
    const countries = new Map();
    for (const d of days.slice(n)) for (const c of byDay.get(d)?.sum.countryMap ?? []) countries.set(c.clientCountryName, (countries.get(c.clientCountryName) ?? 0) + c.requests);
    value = {
      visitors: pick((g) => g.uniq.uniques),
      pageViews: pick((g) => g.sum.pageViews),
      requests: pick((g) => g.sum.requests),
      threats: pick((g) => g.sum.threats),
      countries: [...countries].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([code, v]) => ({ label: countryName(code), value: v }))
    };
  } catch (e) {
    console.error('cloudflare analytics', e?.message ?? e);
    return { error: String(e?.message ?? e).slice(0, 200) };
  }
  cache.set(n, { at: Date.now(), value });
  return value;
}

let regionNames;
function countryName(code) {
  try { regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' }); return regionNames.of(code) ?? code; } catch { return code; }
}
