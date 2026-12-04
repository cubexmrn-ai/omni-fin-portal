// app/sitemap.js
//
// Next.js App Router's built-in sitemap convention: a default-exported
// function returning an array of { url, lastModified, changeFrequency,
// priority } entries. Next.js serves this at /sitemap.xml automatically
// — no separate XML templating needed.
//
// Lists every static route plus every statically-generated dynamic
// route (the same sets each route's own generateStaticParams() already
// pre-renders at build time — see the ARCHITECTURAL NOTE below for why
// that's the right source of truth to reuse here):
//   - /converters/[pair]   -> lib/pairSlugs.js's FEATURED_PAIRS
//   - /converters/unit/[slug] -> lib/unitSlugs.js's FEATURED_UNIT_PAIRS
//   - /learn/[level]/[lesson] -> lib/academyData.js's getAllLessonsFlat()
//
// ARCHITECTURAL NOTE: each of those three lists is already each route's
// single source of truth for generateStaticParams() (see the header
// comments in app/converters/[pair]/page.jsx, app/converters/unit/
// [slug]/page.jsx, and app/learn/[level]/[lesson]/page.jsx) — reusing
// the exact same list here guarantees the sitemap can never drift out
// of sync with what's actually pre-rendered. A non-featured pair slug
// (e.g. some other valid "<from>-to-<to>" combination) still resolves
// on-demand at runtime but is intentionally left out of the sitemap,
// the same way it's left out of generateStaticParams().
//
// Every entry below must resolve to the real, canonical production
// URL — lib/siteUrl.js's getSiteUrl() now hardcodes
// https://www.omnifinportal.com whenever Vercel reports this as the
// production deployment (VERCEL_ENV === "production"), so this
// sitemap, app/robots.js, and every page's metadata/JSON-LD all share
// one single source of truth for the domain and can no longer drift
// apart — see that file's header comment for why a previous version
// of getSiteUrl() could leak a preview deployment's hostname here.

import {
  FEATURED_PAIRS,
  FEATURED_BASE_CURRENCIES,
  FEATURED_AMOUNT_PAIRS,
  FEATURED_ZAKAT_GOLD_AMOUNTS,
} from "@/lib/pairSlugs";
import { FEATURED_UNIT_PAIRS } from "@/lib/unitSlugs";
import { getAllLessonsFlat } from "@/lib/academyData";
import { BLOG_POSTS } from "@/lib/blogPosts";
import { getSiteUrl } from "@/lib/siteUrl";
import { getPairSpecificContent } from "@/components/converters/pairEducationalContent";

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  // A single "build time" timestamp shared by every entry below. This
  // sitemap doesn't track true per-page last-edited dates (none of this
  // project's content has one), so a shared build-time stamp is the
  // honest choice — it tells crawlers "this sitemap was generated now",
  // not "this exact page changed at this exact second".
  const now = new Date();

  const staticRoutes = [
    { path: "/", changeFrequency: "daily", priority: 1.0 },
    { path: "/converters", changeFrequency: "daily", priority: 0.9 },
    { path: "/calculators", changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools/gold-jewellery-calculator", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools/loan-emi-tax-calculator", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools/zakat-calculator", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools/savings-inflation-calculator", changeFrequency: "weekly", priority: 0.8 },
    // Phase 1 pSEO calculator corridors (Oct 30 2026 strategy round) —
    // same priority tier as the other Household Financial Tools above.
    { path: "/tools/retirement-calculator", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools/401k-vs-roth-ira-calculator", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools/compound-interest-calculator", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tools/net-worth-tracker", changeFrequency: "weekly", priority: 0.8 },
    // Utility Tools Suite (word-counter, json-formatter, case-converter,
    // base64-encoder, password-generator, image-compressor, markdown-
    // editor, document-summarizer, pdf-table-extractor) intentionally
    // left out of the sitemap as of the Nov 2026 topical-focus pass —
    // these are generic, finance-unrelated utilities, not evergreen
    // finance calculators, and listing them here was diluting the
    // site's finance topical-authority signal ahead of AdSense review.
    // Routes stay live (noIndex: true in each page's own metadata —
    // see lib/pageMetadata.js) for anyone who already bookmarked/
    // linked one; they're just no longer offered to Google for
    // crawling/indexing priority. Dec 2026 de-clutter pass carried
    // this all the way through: they're also out of components/
    // Header.jsx's primary nav now and out of /tools' own grid,
    // living instead at /extras (itself noIndex'd, footer-linked
    // only, and — same as these 9 — deliberately left out of this
    // sitemap).
    { path: "/market-analysis", changeFrequency: "daily", priority: 0.9 },
    // /ai-news intentionally left out of the sitemap as of the Dec
    // 2026 AdSense "Low Value Content" audit fix — the hub's own meta
    // description previously advertised it as an aggregator of
    // third-party headlines, and it sat one click away via the
    // primary nav; see app/ai-news/page.jsx's own noIndex note. Route
    // stays live for direct visitors and RSS readers; just no longer
    // offered to Google for indexing/crawl priority.
    { path: "/embed", changeFrequency: "monthly", priority: 0.5 },
    { path: "/learn", changeFrequency: "weekly", priority: 0.8 },
    { path: "/learn/lab", changeFrequency: "weekly", priority: 0.7 },
    // /community intentionally left out of the sitemap as of the Nov
    // 2026 topical-focus pass — a real feature (see app/community/
    // page.jsx's own noIndex note), just still thin on genuine posts
    // pre-launch. Route stays live; re-add here once post volume
    // builds up.
    //
    // AdSense "Low Value Content" audit fix (Dec 2026): /dashboard and
    // /journal are both out as of this pass too, for the same reason
    // as /community but a harder version of it — both are 100%
    // localStorage-driven with zero server-side content, so Googlebot
    // (which carries no browser state between visits) and any human
    // reviewer with a clean browser profile see a shell of empty
    // cards / "No entries yet — add your first one above." every
    // single time, not "thin for now" but structurally guaranteed thin
    // forever. Routes stay fully live for real, returning visitors —
    // see app/dashboard/page.jsx and app/journal/page.jsx's own
    // noIndex metadata for the matching page-level fix.
    { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.3 },
    { path: "/about", changeFrequency: "monthly", priority: 0.4 },
    { path: "/disclaimer", changeFrequency: "yearly", priority: 0.3 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  ].map((entry) => ({
    url: `${siteUrl}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  // /converters/<pair-slug> — fiat/crypto/metals pairs, rates refresh
  // hourly (see lib/marketData.js), so these are the most volatile
  // content on the site after the homepage.
  //
  // AdSense "Low Value Content" audit fix (Dec 2026): FEATURED_PAIRS
  // has ~240 entries, but only the ones with a curated entry in
  // components/converters/pairEducationalContent.js's
  // PAIR_SPECIFIC_CONTENT (~34) get genuinely unique body copy — the
  // rest render only a shared, name-substituted class-level sentence
  // and three fully templated FAQs, which reads as a wall of near-
  // duplicate programmatic pages to a human/manual reviewer. Those
  // pages stay live (app/converters/[pair]/page.jsx's own
  // generateMetadata sets noIndex on exactly this same
  // getPairSpecificContent() check — the two can't drift apart since
  // they call the identical function) — they're just no longer
  // offered to Google for indexing/crawl-priority until they have real
  // curated content. Re-add a pair here the same day its
  // PAIR_SPECIFIC_CONTENT entry ships.
  const converterPairRoutes = FEATURED_PAIRS.filter((pair) =>
    Boolean(getPairSpecificContent(pair.fromCode, pair.toCode))
  ).map((pair) => ({
    url: `${siteUrl}/converters/${pair.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // /converters/<base-code> — Phase 2 base-currency rate digest pages
  // (e.g. /converters/pkr), same dynamic [pair] route as the pair
  // pages below but resolved via parseBaseOnlySlug — see that
  // function's header comment in lib/pairSlugs.js.
  const baseCurrencyDigestRoutes = FEATURED_BASE_CURRENCIES.map((code) => ({
    url: `${siteUrl}/converters/${code.toLowerCase()}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // /converters/<amount-pair-slug> — Phase 3 amount-specific pSEO
  // pages (e.g. /converters/2000-aed-to-pkr), same dynamic [pair]
  // route resolved via parseAmountPairSlug — targets the literal
  // high-volume search query ("2000 AED to PKR") rather than the bare
  // pair, so it gets the same daily refresh cadence as the pair pages
  // above.
  const converterAmountRoutes = FEATURED_AMOUNT_PAIRS.map((entry) => ({
    url: `${siteUrl}/converters/${entry.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // /converters/zakat-on-<N>-tola-gold — Phase 4 Zakat Gold pSEO pages,
  // same dynamic [pair] route resolved via parseZakatGoldSlug — gold
  // rates refresh hourly just like the currency pairs above.
  const zakatGoldRoutes = FEATURED_ZAKAT_GOLD_AMOUNTS.map((entry) => ({
    url: `${siteUrl}/converters/${entry.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // /converters/unit/<unit-slug> — pure unit math, nothing time-sensitive.
  const unitConverterRoutes = FEATURED_UNIT_PAIRS.map((pair) => ({
    url: `${siteUrl}/converters/unit/${pair.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // /learn/<level>/<lesson> — every Academy lesson across all 5 levels.
  const lessonRoutes = getAllLessonsFlat().map(({ level, lesson }) => ({
    url: `${siteUrl}/learn/${level.id}/${lesson.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // /blog/<slug> — the pSEO/AEO/GEO/LLMO guide posts in lib/blogPosts.js,
  // the same array app/blog/[slug]/page.jsx's generateStaticParams()
  // reads, so this list can never drift out of sync with what's
  // actually pre-rendered. Each post's own `updatedAt` becomes its
  // `lastModified` here, rather than the shared build-time `now` every
  // other route above uses — unlike those, a guide's content genuinely
  // does have a real last-edited date (see lib/blogPosts.js).
  const blogRoutes = BLOG_POSTS.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // /ai-news/<slug> — individual AI News permalinks (app/ai-news/
  // [slug]/page.jsx) are INTENTIONALLY left out of the sitemap as of
  // the Nov 2026 YMYL/trust audit. Each one is OmniFin's own short
  // commentary wrapped around a third-party outlet's headline, not
  // original reporting — at 500+ of these, offering them all to Google
  // for indexing priority reads as exactly the kind of
  // "scaled/syndicated content" signal that risks an AdSense review
  // (see this route's own generateMetadata(), which now also sets
  // `noindex, follow` on every one of these pages directly). The pages
  // themselves stay fully live, linkable, and crawlable (follow is
  // still on) for human visitors, social shares, and internal nav —
  // this purely removes them from the discovery/indexing queue. The
  // /ai-news hub above is unaffected and stays indexed as before.
  return [
    ...staticRoutes,
    ...converterPairRoutes,
    ...converterAmountRoutes,
    ...zakatGoldRoutes,
    ...baseCurrencyDigestRoutes,
    ...unitConverterRoutes,
    ...lessonRoutes,
    ...blogRoutes,
  ];
}
