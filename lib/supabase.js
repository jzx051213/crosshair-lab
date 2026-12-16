/**
 * Minimal Supabase (PostgREST) client — no extra dependency, just fetch.
 * When the two env vars are missing the whole community feature degrades
 * gracefully into a local-only experience.
 */

const URL_BASE = process.env.SUPABASE_URL || '';
const ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

export const supabaseReady = Boolean(URL_BASE && ANON_KEY);

function headers(extra = {}) {
  return {
    apikey: ANON_KEY,
    Authorization: `Bearer ${ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

export async function listCrosshairs(limit = 24) {
  if (!supabaseReady) return [];
  const res = await fetch(
    `${URL_BASE}/rest/v1/crosshairs?select=id,name,config,game,created_at&order=created_at.desc&limit=${limit}`,
    { headers: headers(), cache: 'no-store' },
  );
  if (!res.ok) throw new Error(`Supabase list failed: ${res.status}`);
  return res.json();
}

export async function createCrosshair({ name, game, config }) {
  if (!supabaseReady) throw new Error('Supabase is not configured');
  const res = await fetch(`${URL_BASE}/rest/v1/crosshairs`, {
    method: 'POST',
    headers: headers({ Prefer: 'return=representation' }),
    body: JSON.stringify([{ name, game, config }]),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Supabase insert failed: ${res.status} ${detail}`);
  }
  const rows = await res.json();
  return rows[0];
}
