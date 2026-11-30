// lib/fetchRates.js
//
// Shared helper for calling the internal /api/rates endpoint from both
// server components (relative fetch needs an absolute base URL) and
// client components. Keeps the ISR revalidate window in one place.
//
// AUDIT FIX (2026-11-30): this used to define its own, wrong,
// RATES_REVALIDATE_SECONDS = 3600 with a comment claiming it matched
// app/api/rates/route.js — it didn't; that route (via lib/marketData.js)
// actually serves crypto/metals/commodities on a 5-minute window and
// fiat on a 1-hour window. Re-exporting the real constant here instead
// of defining a second, drifting one.
import { RATES_REVALIDATE_SECONDS } from "@/lib/marketData.js";
export { RATES_REVALIDATE_SECONDS };

/**
 * Resolves an absolute base URL for server-side fetches.
 * Falls back through common Vercel/Next env vars, then localhost.
 */
function resolveBaseUrl() {
  if (typeof window !== "undefined") return ""; // client: relative fetch is fine
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

/**
 * Fetches the latest unified rates payload (fiat + crypto + metals +
 * commodities, all USD-based — see app/api/rates/route.js) from the
 * internal API route. Safe to call from both server components
 * (layouts/pages) and client components (inside useEffect).
 *
 * @param {{ noStore?: boolean }} [options]
 * @returns {Promise<{
 *   base: string,
 *   fiat: Record<string, number>,
 *   crypto: Record<string, number>,
 *   metals: Record<string, number>,
 *   commodities: Record<string, number>,
 *   sources: { fiat: string, crypto: string, metals: string, commodities: string },
 *   fetchedAt: string,
 *   warnings?: string[],
 *   metalsDebug?: object,
 *   commodityNote?: string,
 * }>}
 */
export async function fetchRates(options = {}) {
  const base = resolveBaseUrl();
  const url = `${base}/api/rates`;

  const fetchOptions = options.noStore
    ? { cache: "no-store" }
    : { next: { revalidate: RATES_REVALIDATE_SECONDS } };

  const res = await fetch(url, fetchOptions);

  if (!res.ok) {
    throw new Error(`fetchRates failed with status ${res.status}`);
  }

  return res.json();
}
