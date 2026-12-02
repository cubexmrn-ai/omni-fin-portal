import MarketOverviewBoard from "@/components/MarketOverviewBoard";
import MarketAnalysisHero from "@/components/MarketAnalysisHero";
import AiTechnicalAnalysis from "@/components/AiTechnicalAnalysis";
import MarketAnalysisFAQSection from "@/components/market-analysis/MarketAnalysisFAQSection";
import MarketAnalysisFAQStructuredData from "@/components/market-analysis/MarketAnalysisFAQStructuredData";
import MarketAnalysisExplorer from "@/components/market-analysis/MarketAnalysisExplorer";
import EconomicHeatmapDashboard from "@/components/market-analysis/EconomicHeatmapDashboard";
import WatchlistStrip from "@/components/market-analysis/WatchlistStrip";
import CorrelationMatrix from "@/components/market-analysis/CorrelationMatrix";
import AdSlot from "@/components/AdSlot";
import FinancialDisclaimerNote from "@/components/FinancialDisclaimerNote";
import GoDeeperStrip from "@/components/GoDeeperStrip";
import PlainEnglishTakeaway from "@/components/market-pulse/PlainEnglishTakeaway";
import { getUnifiedRates } from "@/lib/marketData";
import { getWatchlistSnapshot, getCompositeSentiment, getVolatilityWatch } from "@/lib/marketPulse";
import { buildMetadata } from "@/lib/pageMetadata";

// Nov 2 2026 GSC round: this page sits at ~position 8.5 with real
// impressions (113 in the last export) but a flat 0% CTR — unlike the
// /converters/* pages, there's no Google SERP widget intercepting this
// query, so a title/description rewrite has a real shot at converting
// those impressions into clicks. The old copy buried "free, no login"
// at the very end of the description and led the title with a dry
// feature list rather than the value prop — this version front-loads
// "Free" and the specific, concrete instruments (Gold, Bitcoin, S&P
// 500, EUR/USD) likely to match a searcher's actual query terms.
export const metadata = buildMetadata({
  title: "Free Live Market Analysis & AI Technical Charts | OmniFin Portal",
  description:
    "Free, no-signup live market analysis: real-time Gold, Bitcoin, S&P 500 and EUR/USD charts plus instant AI-powered technical analysis (RSI, Fibonacci, Support/Resistance).",
  path: "/market-analysis",
});

// This page used to be `export const revalidate = 900` (ISR): Next.js
// tried to statically render it once at build time, then refresh in
// the background every 15 minutes. That build-time prerender is
// exactly what started timing out ("Static page generation for
// /market-analysis ... took more than 60 seconds") once a real paid
// GEMINI_API_KEY made getSentimentEngineSnapshot() actually perform
// its full sequential AI calls instead of short-circuiting to instant
// templated fallbacks.
//
// `force-dynamic` makes Next render this page fresh on every request
// instead of attempting that build-time prerender at all — no more
// build timeout. The 15-minute "refreshes periodically, not on every
// single visitor" behavior ISR gave this page is preserved a layer
// deeper instead: the AI function is called through
// lib/cachedData.js's unstable_cache()-wrapped version, which caches
// its real result in Next's Data Cache for the same 900s window,
// populated lazily on first request rather than blocking `next build`.
// `maxDuration` gives a cold (cache-miss) request more time than the
// platform default to finish that first real AI pipeline run — raise
// this further if a cold request still times out on your Vercel plan.
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default async function MarketAnalysisPage() {
  // Same getUnifiedRates() payload /ai-news and the homepage read from
  // — powers this page's own copy of the shared multi-instrument
  // sentiment bar (components/market-pulse/SentimentPulseBar.jsx) via
  // MarketAnalysisExplorer below.
  let ratesData = null;
  try {
    ratesData = await getUnifiedRates();
  } catch {
    ratesData = null;
  }

  // PHASE 3 ADDITION: the watchlist strip's 5 rows (price, live bias
  // score, 24h change where genuinely available, volatility flag) —
  // computed server-side from the exact same ratesData above, so
  // there's no second live-rate fetch for this one section.
  const watchlistRows = ratesData ? getWatchlistSnapshot(ratesData) : [];

  // Commit 2 — same composite sentiment/volatility-watch engines the
  // homepage's Hero already computes from this same ratesData shape,
  // reused here to drive the plain-English takeaway below rather than
  // inventing a page-specific version of either number.
  const technical = ratesData ? getCompositeSentiment(ratesData) : null;
  const volatility = ratesData ? getVolatilityWatch(ratesData) : null;

  return (
    <>
      <MarketAnalysisFAQStructuredData />
      <MarketAnalysisHero />

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <FinancialDisclaimerNote />
      </div>

      {/* DEC 2026 DE-CLUTTER PASS (User-First Product Audit,
          Remove/Trim #3) — MarketOverviewBoard (the live ticker strip
          + full chart) moved up to lead, directly under the
          disclaimer: a visitor who searched "gold price today" or
          "live forex chart" gets the actual price/chart first, not
          after an AI terminal, a macro heatmap, and a correlation
          card. It was previously dead last, below even the sentiment
          dial — exactly backwards for that search intent. Everything
          below here is now explicitly "go deeper" material for a
          visitor who's still here after the snapshot, culminating in
          the Correlation Matrix (see its own relocation note below)
          immediately before the "go deeper" links, i.e. genuinely
          below the fold rather than competing with the chart for
          first attention. */}
      <MarketOverviewBoard />

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <PlainEnglishTakeaway technical={technical} volatility={volatility} ratesData={ratesData} />
      </div>

      {/* `dark` activates AiTechnicalAnalysis's existing dark:-variant
          classes (already written throughout that component) so this
          slot gets the full high-contrast terminal look rather than a
          light card dropped onto a dark section background. */}
      {/* PHASE 3 ADDITION: the Watchlist Strip sits directly below the
          AI Technical Analysis panel it controls — a "workspace"
          layout rather than a single-instrument snapshot. Clicking any
          row updates the panel above via the shared `?instrument=` URL
          param (lib/instrumentParam.js), no page reload. */}
      <section className="dark bg-slate-950 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <AiTechnicalAnalysis />
          <div className="mt-6">
            <WatchlistStrip rows={watchlistRows} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-sm font-bold text-slate-900">
          Macro Economic Heatmap & Impact Dial Dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Economic-release heatmap, live USD and commodities impact
          gauges, and real-time asset macro score rankings.
        </p>
        <div className="mt-5 rounded-2xl border border-white/10 bg-ink p-4 sm:p-6">
          <EconomicHeatmapDashboard ratesData={ratesData} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <MarketAnalysisExplorer ratesData={ratesData} />
      </section>

      {/* DEC 2026 DE-CLUTTER PASS — Correlation Matrix moved down from
          the Heatmap section above (it used to sit directly under it,
          two heavy technical widgets back-to-back before a visitor
          ever saw a price). It's a genuinely useful tool for someone
          who already knows what they're looking at, but low value-per-
          pixel for the "gold price today" search intent this page
          mostly serves — so it's now the last heavy widget on the
          page, directly before "go deeper," not competing with the
          live chart for first attention. See CorrelationMatrix.jsx's
          own header comment for why this builds a real correlation
          from live session samples rather than faking a historical one
          with no data behind it. */}
      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8">
        <CorrelationMatrix initialRatesData={ratesData} />
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-2 sm:px-6 lg:px-8">
        <GoDeeperStrip source="market_analysis" />
      </div>

      {/* AdSense & Monetization Readiness: bottom banner slot — see
          components/AdSlot.jsx. */}
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <AdSlot slot="" label="Advertisement" minHeight={120} />
      </div>

      <MarketAnalysisFAQSection />
    </>
  );
}
