// lib/newsSlug.js
//
// Deterministic, storage-free slugging for individual AI News headlines
// (app/ai-news/[slug]/page.jsx). This project has no database — every
// headline in lib/newsAggregator.js's getAggregatedNews() is ephemeral,
// re-fetched from live RSS feeds and re-ranked on every 15-minute Data
// Cache refresh (lib/cachedData.js's getCachedAggregatedNews()). So a
// permalink here can't be "look up item #123 in a table" the way a real
// CMS would — instead, the slug is PURE FUNCTION of the item's own
// stable fields (source + title + original link), so:
//
//   1. The same headline always produces the same slug, for as long as
//      it keeps appearing in the live feed window (RSS feeds commonly
//      keep an item listed for hours to a few days) — a real, stable
//      URL while the story is current.
//   2. Nothing needs to be written anywhere to "create" a permalink —
//      the hub page (app/ai-news/page.jsx) and the detail route
//      (app/ai-news/[slug]/page.jsx) each independently recompute the
//      same slug from the same live data and arrive at the same URL.
//   3. Once a headline rotates out of the feed entirely, its slug can
//      no longer be matched against anything live — the detail route
//      calls notFound() in that case (a real 404, not a disguised
//      redirect to the hub), which is the honest, Google-guideline-
//      correct way to handle a URL whose content has genuinely expired,
//      and reuses this project's existing branded app/not-found.jsx
//      recovery page rather than inventing new UX for it.
//
// Node's crypto module is fine here — every caller of this file runs
// server-side only (a Server Component or another server-only lib),
// never bundled for the browser.

import crypto from "crypto";

function slugifyPart(text, maxLen) {
  return (text || "")
    .toString()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLen)
    .replace(/-+$/, "");
}

/**
 * The TRULY stable part of a headline's identity: a short hash of the
 * original article URL (falling back to the title when a source
 * genuinely has no link, e.g. mock/offline fallback items). Unlike
 * the human-readable slug below, this never changes for the same
 * underlying story — a source editing its headline text mid-cycle
 * (a live percentage figure, a corrected number) does not change its
 * `link`, so this hash stays identical across every such edit.
 *
 * GSC AUDIT FIX (Nov 2026): this hash was already computed correctly
 * and stably — the Nov 2026 GSC export's duplicate-URL clusters
 * (e.g. "intel-stock-plunges-21..." / "...-16..." / "...-20..." all
 * sharing hash "ec4174ea") prove it. The bug was that the FULL slug
 * below still embeds the volatile `titlePart`, so a title edit still
 * minted a brand-new URL even though this hash correctly recognized
 * it as the same story. See resolveStableNewsItemSlug() in
 * lib/newsStore.js, which is the actual fix: it looks up any
 * already-archived slug sharing this same hash and reuses it instead
 * of letting a title edit mint a new canonical URL.
 */
export function newsItemHash(item) {
  const hashInput = item?.link || item?.title || "";
  return crypto.createHash("sha1").update(hashInput).digest("hex").slice(0, 8);
}

/**
 * Builds this headline's permalink slug. Only `source`, `title`, and
 * `link` feed the result — anything else on the item (excerpt,
 * sentiment, summary, publishedAt) can legitimately change between
 * cache refreshes without changing the URL.
 *
 * NOTE: this is the NAIVE, title-sensitive slug — the title portion
 * can change if the source live-edits its headline, even though
 * newsItemHash() above stays stable. Callers that care about a
 * permalink staying put across a headline edit (the ai-news hub and
 * detail pages, and the permanent archive writer) should use
 * lib/newsStore.js's resolveStableNewsItemSlug()/
 * attachStableNewsItemSlugs() instead, which fall back to this
 * function only when no archived slug for the same hash exists yet
 * (first time this story is ever seen) or when the archive isn't
 * configured for this deployment at all.
 */
export function buildNewsItemSlug(item) {
  const sourcePart = slugifyPart(item?.source, 24) || "news";
  const titlePart = slugifyPart(item?.title, 70) || "story";
  return `${sourcePart}-${titlePart}-${newsItemHash(item)}`;
}

/** Attaches a computed `.slug` to every item in a list — used once by
 * app/ai-news/page.jsx so every child component (NewsWireFeed,
 * MacroImpactHero, NewsStructuredData) gets it for free as a plain
 * string prop, with no second slug computation anywhere downstream. */
export function attachNewsItemSlugs(items) {
  return (items || []).map((item) => ({
    // Mock/offline fallback items (lib/newsAggregator.js's
    // MOCK_FALLBACK_ITEMS, `isMock: true`) get no slug at all, not a
    // slug nobody can ever reach. They have no real `link`, and
    // app/ai-news/[slug]/page.jsx filters them out of its own lookup
    // too, so a permalink for one would always 404 anyway — null here
    // means the hub renders them exactly as it already does today
    // (plain, non-clickable text), with zero behavior change to the
    // existing "every live feed is down" fallback UI.
    ...item,
    slug: item.isMock ? null : buildNewsItemSlug(item),
  }));
}

/** Finds the item in a list whose computed slug matches — used by the
 * detail route. Returns null (never throws) when nothing matches,
 * which the caller treats as "this story has rotated out of the live
 * feed" and handles with notFound(). */
export function findNewsItemBySlug(items, slug) {
  if (!slug) return null;
  return (items || []).find((item) => buildNewsItemSlug(item) === slug) || null;
}
