import NewsStructuredData from "@/components/NewsStructuredData";
import EconomicCalendar from "@/components/EconomicCalendar";
import AiNewsHero from "@/components/AiNewsHero";
import MarketInsightsExplorer from "@/components/ai-news/MarketInsightsExplorer";
import MacroImpactHero from "@/components/ai-news/MacroImpactHero";
import { getCachedAggregatedNews } from "@/lib/cachedData";
import {
  getLatestWithMacroImpact,
  isNewsStoreConfigured,
  attachStableNewsItemSlugs,
  resolveStableNewsItemSlug,
} from "@/lib/newsStore";
import { getUnifiedRates } from "@/lib/marketData";
import { buildMetadata } from "@/lib/pageMetadata";
import GoDeeperStrip from "@/components/GoDeeperStrip";

const aiNewsMetadata = buildMetadata({
  title: "Financial News & Economic Calendar — Forex, Crypto, Commodities & Stocks | OmniFin Portal",
  // AdSense "Low Value Content" / YMYL audit fix (Dec 2026): the old
  // copy here ("60+ live finance headlines... all on one page") read,
  // to both Google's systems and a human AdSense reviewer, as a
  // straightforward description of a headline aggregator — exactly
  // the signal the audit flagged. Rewritten to foreground this page's
  // own original output (the live composite sentiment/volatility
  // engine in lib/marketPulse.js and the economic calendar widget),
  // which is genuinely this site's own analysis, not a restatement of
  // what's aggregated below it.
  description:
    "Live composite market sentiment and volatility watch for Gold, EUR/USD and Bitcoin from OmniFin Portal's own sentiment engine, plus a real-time economic calendar (USD, EUR, GBP, JPY, AUD, CAD, CHF, CNY) and curated macro-impact commentary.",
  path: "/ai-news",
  // Same audit fix: this hub's individual /ai-news/[slug] commentary
  // pages were already noIndex'd (OmniFin commentary wrapped around a
  // third-party headline, per that route's own metadata) — but the
  // hub itself, which explicitly describes aggregated third-party
  // headlines, was not, and sat one click from every page on the site
  // via the primary nav (now also fixed — see components/Header.jsx).
  // Dropped from app/sitemap.js in the same pass. Page stays fully
  // live; this only removes it from indexing/crawl priority.
  noIndex: true,
});

// RSS discovery (Week 4, Task 28): lets feed readers and browsers find
// /feed.xml automatically from this page, in addition to it being
// directly linkable.
export const metadata = {
  ...aiNewsMetadata,
  alternates: {
    ...aiNewsMetadata.alternates,
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

// This page used to be `export const revalidate = 900` (ISR): Next.js
// tried to statically render it once at build time, then refresh in
// the background every 15 minutes. That build-time prerender is what
// started timing out once a real paid GEMINI_API_KEY made
// getAggregatedNews()'s headline summarization actually perform its
// full AI calls instead of short-circuiting to instant fallbacks —
// same root cause as
// /market-analysis (see that page's own comment for the full
// explanation). `force-dynamic` skips that build-time prerender
// entirely; the 15-minute refresh cadence is preserved a layer deeper
// via lib/cachedData.js's unstable_cache()-wrapped versions of both
// functions instead of the page-level `revalidate`.
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default async function AiNewsPage() {
  let data = null;
  let loadError = null;

  try {
    // Calling the aggregator through lib/cachedData.js's cached
    // wrapper (not lib/newsAggregator.js directly, and no HTTP
    // self-fetch to /api/news-ai either — see the top of
    // lib/newsAggregator.js for why that self-fetch was the actual
    // cause of this page's "DOCTYPE is not valid JSON" error in
    // production). getAggregatedNews() is also designed to never throw
    // (per-feed try/catch + a static mock fallback if every feed
    // fails), so loadError below should now only ever fire on a truly
    // unexpected bug, not a network/feed issue.
    data = await getCachedAggregatedNews();
  } catch (err) {
    loadError = err.message;
  }

  // Same getUnifiedRates() payload the Metals & Commodities Calculator,
  // Currency Converter, and /market-analysis's AI Technical Analysis
  // tool all read from — the sentiment pulse bar inside
  // MarketInsightsExplorer reuses it directly rather than hitting a
  // second data source.
  let ratesData = null;
  try {
    ratesData = await getUnifiedRates();
  } catch {
    ratesData = null; // getCompositeSentiment()/resolveInstrumentPrice handle a null payload gracefully.
  }

  // Oct 2026: every item now carries a deterministic `.slug` (see
  // lib/newsSlug.js) so NewsWireFeed and MacroImpactHero below can
  // link each headline to its own permalink at
  // /ai-news/[slug] (app/ai-news/[slug]/page.jsx) — computed once
  // here, not re-derived separately by each child component. Mock
  // fallback items (only ever shown when every live RSS feed is down)
  // get `slug: null` and are otherwise left untouched — they still
  // render exactly as before (plain, non-clickable text, same as
  // their missing `.link` already makes them today), so the "every
  // live feed is down" fallback UI is unchanged.
  //
  // GSC AUDIT FIX (Nov 2026 duplicate-URL cluster fix): uses
  // lib/newsStore.js's attachStableNewsItemSlugs() instead of lib/
  // newsSlug.js's attachNewsItemSlugs() directly — it resolves to the
  // already-archived canonical slug for a story (keyed off its
  // title-independent hash) when one exists, so the hub only ever
  // links to a story's FIRST-seen URL, even after a source live-edits
  // its headline mid-cycle. Falls back to the naive per-cycle slug
  // when the story hasn't been archived yet or the store isn't
  // configured — identical to today's behavior in both cases.
  const items = await attachStableNewsItemSlugs(data?.items || []);
  const macroImpact = data?.macroImpact
    ? {
        ...data.macroImpact,
        items: await Promise.all(
          (data.macroImpact.items || []).map(async (item) => ({
            ...item,
            slug: await resolveStableNewsItemSlug(item),
          }))
        ),
      }
    : data?.macroImpact;

  // Oct 2026: on a quiet news cycle (macroImpact.items empty), pin the
  // most recent high-impact stories from the permanent archive instead
  // of MacroImpactHero showing its empty state — see that component's
  // header comment. Only ever queried when the live list is actually
  // empty, so this never touches the DB on a normal, busy cycle; a
  // no-op query in that case too (getLatestWithMacroImpact() returns
  // `[]` without configuration or on any error — see
  // lib/newsStore.js), so this is safe to call unconditionally here.
  let macroImpactFallback = [];
  if (!macroImpact?.items || macroImpact.items.length === 0) {
    try {
      macroImpactFallback = await getLatestWithMacroImpact(4);
    } catch {
      macroImpactFallback = [];
    }
  }

  return (
    <>
      <NewsStructuredData items={items} />
      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <AiNewsHero />
        </div>
      </section>

      {/* LAYOUT REFACTOR: fixed top-to-bottom order is now (1) header +
          macro sentiment meter bar, (2) the NEW "AI High-Impact News &
          Sentiment" hero (MacroImpactHero — structured directional-
          impact cards for top-tier macro headlines only, replacing the
          old raw developer-status banner that used to sit right under
          the hero text above, e.g. "AI-generated one-line summaries...
          8 via Gemini"), (3) the real-time Economic Calendar widget,
          (4) the Public News Wire at the very bottom (search + category
          tabs + compact cards + Load More — see NewsWireFeed.jsx).
          MarketInsightsExplorer still owns the meter bar AND the wire
          feed (they share state — see its own header comment), so (2)
          and (3) are passed in as `children` to land in exactly that
          slot between the two. No AI Video Insights grid here any
          more — that's /market-analysis's alone, so the two pages
          don't duplicate each other. UI CLEANUP PASS: the Social Buzz
          Tracker (simulated/Reddit chatter card) and the "Live Market
          Sentiment" 3-card block (components/LiveSentimentIndicator.jsx,
          deleted — a redundant, disclaimer-heavy rule-based blend that
          duplicated what the sentiment pulse bar above already shows
          per-instrument) have both been removed entirely from this page. */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <MarketInsightsExplorer
          newsItems={items}
          loadError={loadError}
          warnings={data?.warnings}
          ratesData={ratesData}
          archiveAvailable={isNewsStoreConfigured()}
        >
          <MacroImpactHero macroImpact={macroImpact} fallbackItems={macroImpactFallback} />
          <div className="mt-10">
            <EconomicCalendar />
          </div>
        </MarketInsightsExplorer>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8">
        <GoDeeperStrip source="ai_news_hub" />
      </section>
    </>
  );
}
