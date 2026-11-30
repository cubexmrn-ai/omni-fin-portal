// app/ai-news/[slug]/page.jsx
//
// Individual permalink page for one AI News headline — added Oct 2026
// to close a real GSC gap: /ai-news (the hub) matched a highly
// specific long-tail query at position 8.3/72 impressions, but the
// hub's own generic title ("Financial News & Economic Calendar...")
// can't match a searcher's intent for one specific story, so it got
// 0% CTR there. Every headline now gets its own URL, metadata, and
// canonical tag instead of only existing as one row inside the hub.
//
// WHAT THIS PAGE IS, HONESTLY: the underlying headline is a third-
// party article from an external outlet (Yahoo Finance, MarketWatch,
// CNBC, FXStreet, CoinDesk, Cointelegraph, OilPrice — see
// lib/newsAggregator.js's FEEDS) that OmniFin Portal links to, not an
// article OmniFin wrote. This page is OmniFin's OWN commentary page
// ABOUT that headline — the AI-generated one-line gloss, the rule-
// based/AI macro directional read when one exists, and a live related-
// asset rate pulled from this site's own feed — with a prominent,
// unambiguous link to read the real story at its original source. See
// components/ai-news/NewsItemStructuredData.jsx for how that honesty
// bar carries into the page's own JSON-LD, matching the same
// documented principle components/NewsStructuredData.jsx already
// follows on the hub page.
//
// STORE-FIRST, LIVE-FALLBACK (added Oct 2026): this route first checks
// the permanent archive (lib/newsStore.js's `news_items` table) for the
// slug — that's what makes a permalink Google already indexed stay
// valid forever even once the headline has rotated out of the live
// 15-minute RSS window. If the archive isn't configured for this
// deployment (SUPABASE_SERVICE_ROLE_KEY unset) or genuinely has never
// seen this slug, this falls back to the exact original approach: call
// the same getCachedAggregatedNews() the hub page already calls and
// find the matching item by recomputing its slug (see lib/newsSlug.js's
// header comment for why that's safe and stable without any storage).
// Only if BOTH miss does this call notFound() — a real 404 via this
// project's existing branded app/not-found.jsx, never a disguised
// redirect to the hub (which Google's own guidelines call out as a
// "soft 404" anti-pattern).

import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import BreadcrumbStructuredData from "@/components/BreadcrumbStructuredData";
import NewsItemStructuredData from "@/components/ai-news/NewsItemStructuredData";
import AdSlot from "@/components/AdSlot";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import { getCachedAggregatedNews } from "@/lib/cachedData";
import { getNewsItemBySlug, attachStableNewsItemSlugs, resolveStableNewsItemSlug } from "@/lib/newsStore";
import { getUnifiedRates } from "@/lib/marketData";
import { getPairRate } from "@/lib/assetConversion";
import { matchCalculatorCta } from "@/lib/calculatorCtaMatch";
import { matchPillarGuide } from "@/lib/pillarGuideMatch";
import { BLOG_POSTS } from "@/lib/blogPosts";
import MiniCalculatorPreview from "@/components/ai-news/MiniCalculatorPreview";
import { buildMetadata } from "@/lib/pageMetadata";
import { getSiteUrl } from "@/lib/siteUrl";
import { formatNumber } from "@/lib/formatNumber";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Maps lib/newsAggregator.js's relatedAssets labels to a live converter
// pair on this site, for the "what does this mean for the rate right
// now" widget below — real, genuine added value beyond the scraped
// excerpt, not decoration. Assets this site has no pair page for
// (Oil, S&P 500/Stocks — there's no commodities-pair or equity-index
// converter on this platform) are intentionally left unmapped rather
// than linked somewhere irrelevant.
const ASSET_TO_PAIR = {
  Gold: { fromClass: "metals", fromCode: "XAU", toClass: "fiat", toCode: "USD" },
  Silver: { fromClass: "metals", fromCode: "XAG", toClass: "fiat", toCode: "USD" },
  BTC: { fromClass: "crypto", fromCode: "BTC", toClass: "fiat", toCode: "USD" },
  Bitcoin: { fromClass: "crypto", fromCode: "BTC", toClass: "fiat", toCode: "USD" },
  ETH: { fromClass: "crypto", fromCode: "ETH", toClass: "fiat", toCode: "USD" },
  USD: { fromClass: "fiat", fromCode: "EUR", toClass: "fiat", toCode: "USD" },
  EUR: { fromClass: "fiat", fromCode: "EUR", toClass: "fiat", toCode: "USD" },
  GBP: { fromClass: "fiat", fromCode: "GBP", toClass: "fiat", toCode: "USD" },
};

// React's cache() dedupes this within a single request — generateMetadata()
// below and the page component itself both need the same lookup, and
// without this each would independently call getCachedAggregatedNews()
// (cheap once its 15-minute Data Cache entry is warm, but not free on a
// cold cache). This guarantees exactly one call either way, scoped to
// this one request only (not a new persistent cache).
const loadMatch = cache(async (slug) => {
  const data = await getCachedAggregatedNews();
  // GSC AUDIT FIX (Nov 2026 duplicate-URL cluster fix): uses lib/
  // newsStore.js's attachStableNewsItemSlugs() instead of lib/
  // newsSlug.js's attachNewsItemSlugs() directly — see that page's
  // matching comment. Needed so `item.slug`/`allItems[].slug` further
  // down are the same CANONICAL strings the hub actually links to,
  // not a freshly-recomputed (and potentially different, if the
  // headline got live-edited) slug that would never match.
  // "More headlines" always pulls from this live batch regardless of
  // where the matched item itself came from — a thin related-reads
  // list is a fine place for this to stay simple.
  const items = await attachStableNewsItemSlugs((data?.items || []).filter((entry) => !entry.isMock));

  // Store-first: getNewsItemBySlug() is a no-op returning null when the
  // archive isn't configured (see lib/newsStore.js's header comment),
  // so this call is always safe and cheap to make, deployment or not.
  const stored = await getNewsItemBySlug(slug);
  if (stored?.item) {
    return { item: stored.item, macroImpactItem: stored.macroImpactItem, allItems: items };
  }

  // Live fallback — the original (pre-archive) lookup, now also
  // resolved to the canonical slug per item rather than the naive one.
  const item = items.find((entry) => entry.slug === slug) || null;
  const macroImpactCandidates = await Promise.all(
    (data?.macroImpact?.items || []).map(async (entry) => ({
      ...entry,
      slug: await resolveStableNewsItemSlug(entry),
    }))
  );
  const macroImpactItem = macroImpactCandidates.find((entry) => entry.slug === slug) || null;
  return { item, macroImpactItem, allItems: items };
});

export async function generateMetadata({ params }) {
  const { item, macroImpactItem } = await loadMatch(params.slug);

  if (!item) {
    return buildMetadata({
      title: "Story No Longer Available | OmniFin Portal AI News",
      description:
        "This headline has rotated out of our live news wire. Browse the latest financial news on OmniFin Portal.",
      path: `/ai-news/${params.slug}`,
      noIndex: true,
    });
  }

  const title = `${item.title} — ${item.source} | OmniFin Portal AI News`;

  // Oct 29 2026 GSC review: a dry, institutional headline (e.g. "Aviva
  // Investors launches tokenized share class...") can rank just as well
  // as a narrative one and still get 0% CTR — the gap isn't fixable by
  // editing the real third-party headline (that stays verbatim, same
  // honesty bar as NewsItemStructuredData.jsx's `citation`), but the
  // macro impact read below IS OmniFin's own, already-computed data
  // that was never making it into the snippet. Leading the description
  // with it gives both a searcher and an AI answer engine a concrete,
  // factual reason to click/cite beyond a plain restatement of the
  // headline — same honesty bar as the page body: only real computed
  // directional reads, never invented ones.
  const impactClause =
    macroImpactItem && (macroImpactItem.favorable?.length || macroImpactItem.unfavorable?.length)
      ? `Likely impact: ${[
          macroImpactItem.favorable?.length ? `favorable for ${macroImpactItem.favorable.join(", ")}` : null,
          macroImpactItem.unfavorable?.length ? `unfavorable for ${macroImpactItem.unfavorable.join(", ")}` : null,
        ]
          .filter(Boolean)
          .join("; ")}. `
      : "";
  const description = (impactClause + (item.summary || item.excerpt || item.title)).slice(0, 300);

  return buildMetadata({
    title,
    description,
    path: `/ai-news/${item.slug}`,
    type: "article",
    // AUDIT FIX (Nov 2026 YMYL/trust pass): the underlying headline is a
    // third-party article this page comments on, not original OmniFin
    // reporting (see this file's header comment) — hundreds of these
    // syndicated/aggregated pages risk reading to Google as "scaled
    // content abuse" or low-value content ahead of AdSense review. The
    // page itself stays fully live and linkable for human visitors,
    // social sharing, and internal navigation (no change there); this
    // only asks Google not to index the individual permalink while
    // still following its links. The /ai-news hub itself is unaffected
    // and stays indexed.
    noIndex: true,
  });
}

export default async function AiNewsItemPage({ params }) {
  const { item, macroImpactItem, allItems } = await loadMatch(params.slug);
  if (!item) notFound();

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/ai-news/${item.slug}`;

  const relatedAssets = item.relatedAssets || [];
  const assetPairs = relatedAssets
    .map((asset) => ({ asset, pair: ASSET_TO_PAIR[asset] }))
    .filter((entry) => entry.pair);

  let ratesPayload = null;
  if (assetPairs.length > 0) {
    try {
      ratesPayload = await getUnifiedRates();
    } catch {
      ratesPayload = null; // Widget below just renders nothing per asset without a rate.
    }
  }

  const relatedHeadlines = allItems
    .filter((i) => i.slug !== item.slug && i.category === item.category)
    .slice(0, 4);

  // Phase 1 roadmap item (Oct 30 2026): a sharper, headline-specific
  // calculator CTA for the subset of stories whose own text literally
  // names a matching topic (retirement, 401(k)/Roth, compound
  // interest, net worth) — see lib/calculatorCtaMatch.js's header
  // comment for why this is keyword-gated rather than a loose
  // category guess. Most headlines won't match anything, and for
  // those the evergreen Academy CTA below remains the only CTA, same
  // as before this change.
  const calculatorCta = matchCalculatorCta(item);

  // Nov 3 2026 traffic-concentration round: a second, separate
  // evidence-gated match (see lib/pillarGuideMatch.js's header
  // comment) pointing a headline at the single evergreen /blog/
  // deep-dive that actually covers its topic — closing the GSC-
  // observed gap where the 2 viral 401(k)/retirement human-interest
  // stories drove 83% of all clicks while every evergreen guide sat
  // at 0, with nothing on those permalinks pointing a reader toward
  // them. Independent of calculatorCta above: a story can earn
  // either, both, or neither.
  const pillarGuide = matchPillarGuide(item);

  // Nov 9 2026 round: the GSC audit identified these AI News permalinks
  // as literally the highest-crawl-frequency pages on the entire site
  // (every GSC pull this window shows the 401(k)/retirement human-
  // interest headlines carrying 80%+ of all clicks), yet the ONLY path
  // from here into the evergreen /blog/ guides was the pillarGuide card
  // above — which only renders when this specific headline's own text
  // happens to match one guide's topic. Most headlines don't match
  // anything, so most of this page's crawl/link equity was going
  // nowhere. This is a second, deliberately UNCONDITIONAL block —
  // always renders, independent of topical match — so every single
  // permalink on the site's highest-traffic page type feeds crawl
  // priority into the guides, same evergreen/generic intent as
  // components/HomeSections.jsx's LatestGuidesSection (always the most
  // recently published posts, not hardcoded to today's 4). Excludes
  // whichever guide the topical pillarGuide card above already linked,
  // so a reader never sees the exact same guide offered twice on one
  // page.
  const unconditionalGuides = [...BLOG_POSTS]
    .filter((post) => !pillarGuide || `/blog/${post.slug}` !== pillarGuide.href)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 3);

  return (
    <>
      <NewsItemStructuredData item={item} pageUrl={pageUrl} siteUrl={siteUrl} />
      <BreadcrumbStructuredData
        items={[
          { name: "Home", href: "/" },
          { name: "AI News", href: "/ai-news" },
          // The category crumb is intentionally left out of the
          // breadcrumb trail entirely (rather than included without a
          // URL) because /ai-news's category tabs
          // (components/ai-news/MarketInsightsExplorer.jsx) are plain
          // client-side state, not driven by a URL query param, so
          // "/ai-news?category=X" would silently do nothing — the same
          // kind of promised-but-missing capability this project's own
          // honesty bar has flagged and fixed before (see
          // components/SiteStructuredData.jsx's SearchAction history).
          // Every remaining crumb — including this current-page one —
          // gets a real, resolvable href: Google Search Console now
          // flags an itemListElement entry with no "item" URL as an
          // error ("Missing field 'item'"), even for the final/current
          // page, so the old "last item can omit item" assumption no
          // longer holds in practice. `pageUrl` above is already this
          // exact page's own canonical URL.
          { name: item.title, href: `/ai-news/${item.slug}` },
        ]}
      />

      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
          <nav className="text-xs text-slate-400">
            <Link href="/ai-news" className="hover:text-brand-600">
              AI News
            </Link>
            {item.category && (
              <>
                <span className="mx-1.5">/</span>
                <span className="text-slate-500">{item.category}</span>
              </>
            )}
          </nav>

          <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
            {item.title}
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            {item.source}
            {item.publishedAt && (
              <> · {new Date(item.publishedAt).toUTCString()}</>
            )}
          </p>

          {item.link && (
            <TrackedCtaLink
              href={item.link}
              external
              eventName="ai_news_outlet_click"
              eventParams={{ slug: item.slug, source: item.source }}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100"
            >
              Read the full story at {item.source} ↗
            </TrackedCtaLink>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="text-sm font-semibold text-slate-900">OmniFin Portal&apos;s take</h2>
          {item.summaryStatus === "ready" && item.summary ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.summary}</p>
          ) : item.excerpt ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Excerpt from {item.source}:{" "}
              </span>
              &ldquo;{item.excerpt}&rdquo;
            </p>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              No summary available yet for this headline — read the full story at the link above.
            </p>
          )}

          {item.sentiment && (
            <p className="mt-3 text-xs font-medium text-slate-500">
              Rule-based headline sentiment:{" "}
              <span className="font-semibold text-slate-700">{item.sentiment}</span>
            </p>
          )}
        </div>

        {/* Oct 31 2026 GA4 engagement review: this block used to sit
            below the ad slot and related-headlines list — far enough
            down that on the exact headline type it's most relevant for
            (the retirement/401(k) human-interest stories driving this
            page's best clicks), GA4 showed visitors bouncing at ~7-10s,
            almost certainly before ever scrolling this far. Promoted to
            directly follow the "take" card — the first thing visible
            after the hero — so the in-site next-step is on-screen
            immediately for exactly the stories where it's genuinely
            relevant (see lib/calculatorCtaMatch.js: this still only
            renders when the headline's own text names the topic, same
            honesty gate as before, just surfaced earlier).

            Nov 1 2026 retention round: the plain "Try the X Calculator
            →" link out to the full /tools/* page is now followed by an
            actually-interactive mini-preview (MiniCalculatorPreview,
            below) so the FIRST interaction happens inline, with zero
            navigation — the full tool page is still one click away via
            its own CTA inside that component, for anyone who wants the
            complete breakdown. */}
        {calculatorCta && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 text-sm">
            <p className="font-semibold text-slate-900">
              This story touches on {calculatorCta.label.toLowerCase()}
            </p>
            <p className="mt-1 text-slate-600">{calculatorCta.blurb}</p>

            <MiniCalculatorPreview
              calculatorCta={calculatorCta}
              headlineText={`${item.title} ${item.summary || item.excerpt || ""}`}
              slug={item.slug}
            />
          </div>
        )}

        {/* Nov 3 2026 traffic-concentration round: a contextual link
            into the matching evergreen /blog/ guide — see
            lib/pillarGuideMatch.js. Separate block from the
            calculator CTA above (both can render for the same
            story) because this is pointing at a full deep-dive
            article, not an inline interactive tool, and reads better
            as its own distinct card rather than crowded into the
            calculator one. */}
        {pillarGuide && (
          <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 text-sm">
            <p className="font-semibold text-slate-900">Go deeper: {pillarGuide.label}</p>
            <p className="mt-1 text-slate-600">{pillarGuide.blurb}</p>
            <TrackedCtaLink
              href={pillarGuide.href}
              eventName="ai_news_pillar_guide_click"
              eventParams={{ slug: item.slug, guide: pillarGuide.id }}
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
            >
              Read the full guide →
            </TrackedCtaLink>
          </div>
        )}

        {/* Nov 9 2026 round: unconditional static link block — see the
            unconditionalGuides comment above for why this always
            renders, distinct from the topically-gated pillarGuide card
            above it. */}
        {unconditionalGuides.length > 0 && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-slate-900">From the OmniFin Academy guides</h2>
            <div className="mt-3 space-y-2">
              {unconditionalGuides.map((post) => (
                <TrackedCtaLink
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  eventName="ai_news_static_guide_click"
                  eventParams={{ slug: item.slug, guide: post.slug }}
                  className="block rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {post.title}
                </TrackedCtaLink>
              ))}
            </div>
          </div>
        )}

        {macroImpactItem && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-slate-900">Likely macro impact</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {macroImpactItem.favorable.map((asset) => (
                <span
                  key={`fav-${asset}`}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700"
                >
                  🟢 Favorable for {asset}
                </span>
              ))}
              {macroImpactItem.unfavorable.map((asset) => (
                <span
                  key={`unfav-${asset}`}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700"
                >
                  🔴 Unfavorable for {asset}
                </span>
              ))}
            </div>
            {macroImpactItem.note && (
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{macroImpactItem.note}</p>
            )}
            <p className="mt-2 text-[11px] text-slate-400">
              {macroImpactItem.provider === "rule-based"
                ? "Rule-based keyword read, not AI-generated."
                : "AI-generated directional read."}
            </p>
          </div>
        )}

        {assetPairs.length > 0 && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-slate-900">Live rate right now</h2>
            <div className="mt-3 space-y-2">
              {assetPairs.map(({ asset, pair }) => {
                const rate = ratesPayload
                  ? getPairRate({ ...pair, ratesPayload })
                  : null;
                const pairSlug = `${pair.fromCode.toLowerCase()}-to-${pair.toCode.toLowerCase()}`;
                return (
                  <TrackedCtaLink
                    key={asset}
                    href={`/converters/${pairSlug}`}
                    eventName="ai_news_converter_click"
                    eventParams={{ slug: item.slug, pair: pairSlug }}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm hover:border-brand-300 hover:bg-brand-50"
                  >
                    <span className="font-medium text-slate-700">{asset}</span>
                    <span className="font-mono text-slate-600">
                      {Number.isFinite(rate)
                        ? `1 ${pair.fromCode} = ${formatNumber(rate, { maximumFractionDigits: 6 })} ${pair.toCode}`
                        : "View live rate →"}
                    </span>
                  </TrackedCtaLink>
                );
              })}
            </div>
          </div>
        )}

        <AdSlot slot="" label="Advertisement" minHeight={100} className="mt-6" />

        {relatedHeadlines.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-slate-900">
              More {item.category || "market"} headlines
            </h2>
            <div className="mt-3 space-y-2">
              {relatedHeadlines.map((related) => (
                <TrackedCtaLink
                  key={related.slug}
                  href={`/ai-news/${related.slug}`}
                  eventName="ai_news_related_headline_click"
                  eventParams={{ from_slug: item.slug, to_slug: related.slug }}
                  className="block rounded-lg border border-slate-100 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:border-brand-300 hover:text-brand-700"
                >
                  {related.title}
                  <span className="ml-1.5 text-xs font-normal text-slate-400">— {related.source}</span>
                </TrackedCtaLink>
              ))}
            </div>
          </div>
        )}

        {/* Oct 29 2026 GSC review: AI News permalinks already link out to
            the relevant /converters pair above, but never anywhere into
            the Academy — an evergreen, always-honestly-relevant CTA
            (financial literacy fundamentals are genuinely useful context
            for any finance headline, unlike forcing a specific
            calculator link onto a story it may not actually relate to)
            closes that gap without stretching the honesty bar. */}
        <div className="mt-6 rounded-xl border border-brand-100 bg-brand-50/60 p-5 text-sm">
          <p className="font-semibold text-slate-900">New to the fundamentals behind stories like this?</p>
          <p className="mt-1 text-slate-600">
            OmniFin Academy covers money basics, risk management, and reading markets — free, self-paced,
            no sign-up required.
          </p>
          <TrackedCtaLink
            href="/learn"
            eventName="ai_news_academy_cta_click"
            eventParams={{ slug: item.slug }}
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            Start OmniFin Academy →
          </TrackedCtaLink>
        </div>

        <div className="mt-8">
          <Link href="/ai-news" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            ← Back to all AI News
          </Link>
        </div>
      </section>
    </>
  );
}
