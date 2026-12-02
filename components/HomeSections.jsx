"use client";

// components/HomeSections.jsx
//
// The homepage's visible content (Hero, the 3 ecosystem sections, and
// the Supported Currencies section) extracted out of app/page.jsx into
// its own "use client" component so it can call useLanguage() / t()
// and re-render in the selected language. app/page.jsx itself must
// stay a Server Component (it exports `revalidate` for ISR, which
// Next.js only allows in a Server Component), so it imports and
// renders these as client children instead of defining them inline.
//
// Content that's SEO-only and invisible to the visitor (the
// EcosystemStructuredData JSON-LD) stays back in app/page.jsx in
// English, which is normal practice for structured data.

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { CURRENCIES } from "@/lib/currencies";
import { CRYPTO_ASSETS } from "@/lib/crypto";
import { BLOG_POSTS } from "@/lib/blogPosts";
import { useAcademyProgress } from "@/hooks/useAcademyProgress";
import UniversalSmartSearch from "@/components/UniversalSmartSearch";

// `levelId` maps each homepage teaser card to lib/academyData.js's own
// level id (order 1-5 = rookie/apprentice/analyst/strategist/pro-trader)
// so AcademyRoadmapSection below can ask useAcademyProgress().isLevelUnlocked()
// for this browser's REAL unlock state, instead of the hardcoded
// `locked: true` for levels 2-5 this array used to carry. That
// hardcoded version never changed no matter how much of the curriculum
// a returning visitor had actually completed — a static, perpetually
// "4 of 5 levels locked" teaser on the page most visitors see most
// often (the User-First Product Audit's Academy-honesty finding).
const ACADEMY_LEVELS = [
  { order: 1, levelId: "rookie", titleKey: "level1Title", subKey: "level1Sub", theme: "emerald" },
  { order: 2, levelId: "apprentice", titleKey: "level2Title", subKey: "level2Sub", theme: "blue" },
  { order: 3, levelId: "analyst", titleKey: "level3Title", subKey: "level3Sub", theme: "violet" },
  { order: 4, levelId: "strategist", titleKey: "level4Title", subKey: "level4Sub", theme: "amber" },
  { order: 5, levelId: "pro-trader", titleKey: "level5Title", subKey: "level5Sub", theme: "rose" },
];

const ACADEMY_THEME_DOT = {
  emerald: "bg-emerald-400",
  blue: "bg-blue-400",
  violet: "bg-violet-400",
  amber: "bg-amber-400",
  rose: "bg-rose-400",
};

// Static fallback shown only when no live `marketPulse` data resolved
// (e.g. the unified rates/sentiment-engine fetches both failed) —
// never fabricate the AI Market Pulse cards' numbers, show this plain
// translated copy instead.
const STATIC_FEATURES = [
  { titleKey: "feature1Title", descKey: "feature1Desc" },
  { titleKey: "feature2Title", descKey: "feature2Desc" },
  { titleKey: "feature3Title", descKey: "feature3Desc" },
];

/** One of the 3 dark "AI Market Pulse" cards below the hero copy —
 * shared layout so Technical Score / Macro Radar / Volatility Watch
 * all read as one family despite very different content. */
function PulseCard({ label, big, sub, children }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink p-5 text-white shadow-card transition-shadow hover:shadow-card-hover">
      <p className="text-[11px] font-semibold text-slate-400">{label}</p>
      <p className="mt-2 font-mono text-2xl font-bold leading-none tracking-tight">{big}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
      {children}
    </div>
  );
}

export function Hero({ marketPulse }) {
  const { t } = useLanguage();
  const { technical, macroThemes, volatility } = marketPulse || {};
  const hasLivePulse = Boolean(technical || (macroThemes && macroThemes.length > 0) || volatility);

  return (
    <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t("heroTitle")}
          </h1>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            {t("heroDescription", { currencyCount: CURRENCIES.length, cryptoCount: CRYPTO_ASSETS.length })}
          </p>

          {/* Universal Smart Search — the primary, most prominent way
              into the site: a single natural-language box that parses
              currency/amount queries, zakat/gold queries, and tool
              intent, and hands back a direct, actionable result
              instead of making the visitor browse to find it
              themselves. See components/UniversalSmartSearch.jsx. */}
          <UniversalSmartSearch />

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#metals-calculator"
              className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-700"
            >
              {t("heroCtaMetals")}
            </a>
            <a
              href="#rates"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              {t("heroCtaRates")}
            </a>
          </div>

          {/* Quick-action row: the 3 highest-intent destinations on the
              site, surfaced directly in the hero so a first-time visitor
              never has to find them in nav. Visually secondary to the
              2 CTAs above (smaller, pill-shaped, icon-led) so they read
              as shortcuts rather than competing with the primary asks. */}
          <div className="mt-3 flex flex-wrap gap-2.5">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              <ToolsQuickIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {t("heroCtaTools")}
            </Link>
            <Link
              href="/tools/zakat-calculator"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              <ZakatQuickIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {t("heroCtaZakat")}
            </Link>
            <Link
              href="/market-analysis"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              <MarketsQuickIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {t("heroCtaMarkets")}
            </Link>
          </div>
        </div>

        {hasLivePulse ? (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {technical && (
              <PulseCard
                label="Technical Score"
                big={`${technical.bullishPct}%`}
                sub={`${technical.directionWord} · ${technical.greedFearWord}`}
              >
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  Composite AI read across the 5 tracked instruments.{" "}
                  <Link href="/market-analysis" className="text-blue-400 hover:text-blue-300">
                    See the full breakdown
                  </Link>
                  .
                </p>
              </PulseCard>
            )}

            {macroThemes && macroThemes.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-ink p-5 text-white shadow-card transition-shadow hover:shadow-card-hover">
                <p className="text-[11px] font-semibold text-slate-400">Macro Radar</p>
                <p className="mt-2 text-base font-bold leading-snug">{macroThemes[0]}</p>
                {macroThemes.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {macroThemes.slice(1).map((theme, idx) => (
                      <span
                        key={idx}
                        className="rounded-full bg-white/5 px-2 py-1 text-[11px] text-slate-300"
                      >
                        {theme}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  High-impact themes currently rotating across tracked macro assets.
                </p>
              </div>
            )}

            {volatility && (
              <div className="rounded-2xl border border-white/10 bg-ink p-5 text-white shadow-card transition-shadow hover:shadow-card-hover">
                <p className="text-[11px] font-semibold text-slate-400">Volatility Watch</p>
                <p className="mt-2 text-base font-bold leading-snug">{volatility.instrumentLabel}</p>
                <p className="mt-1 font-mono text-sm text-amber-300">
                  {volatility.distancePct.toFixed(2)}% from {volatility.side}
                  {volatility.level ? ` (${volatility.level})` : ""}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  The tightest breakout zone right now among the instruments tracked above.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {STATIC_FEATURES.map((f) => (
              <div
                key={f.titleKey}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover"
              >
                <h3 className="text-sm font-semibold text-slate-900">{t(f.titleKey)}</h3>
                <p className="mt-1.5 text-sm text-slate-500">{t(f.descKey)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// Small inline-SVG icons for the hero's quick-action pills — same
// hand-drawn outline convention as the Utility Tools grid icons in
// app/tools/page.jsx, kept local here since these 3 are only used once.
function ToolsQuickIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2-2z" />
    </svg>
  );
}
function ZakatQuickIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v10M9.5 9.3c0-1.3 1.1-2.3 2.5-2.3s2.5 1 2.5 2c0 2.3-5 1.7-5 4 0 1 1.1 2 2.5 2s2.5-1 2.5-2.3" />
    </svg>
  );
}
function MarketsQuickIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 19h16M6 16l4-5 3 3 5-7" />
    </svg>
  );
}

/** Small reusable "open this tool" arrow, used across all 3 ecosystem
 * sections below so the CTA styling stays identical everywhere. */
function CtaArrow() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icons for the 6 Popular Tools cards below — same hand-drawn outline
// convention as app/tools/page.jsx's Utility Tools grid (that file's
// icon components aren't exported, so these are small local redraws
// rather than a cross-file import, matching how this file already
// keeps its own CtaArrow/quick-pill icons self-contained).
function PopularDocSummarizerIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 3h9l3 3v15H6z" />
      <path d="M9 11h6M9 14h6M9 17h3" />
      <path d="M18 2.5 19 4l1.5 1-1.5 1-1 1.5-1-1.5-1.5-1 1.5-1z" />
    </svg>
  );
}
function PopularPdfTableIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 3h9l3 3v15H6z" />
      <path d="M8.5 12h7M8.5 15h7M8.5 18h4M12 9v9" />
    </svg>
  );
}
function PopularCompoundGrowthIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 18 8 12l4 3 6-8" />
      <path d="M17 7h4v4" />
    </svg>
  );
}
function PopularCompareColumnsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3.5" y="4" width="7" height="16" rx="1.5" />
      <rect x="13.5" y="8" width="7" height="12" rx="1.5" />
      <path d="M7 9v.01M17 12v.01" />
    </svg>
  );
}
function PopularNetWorthIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 7h16M4 7l2 10h12l2-10M4 7l3-3h10l3 3" />
      <path d="M9.5 11v3M14.5 11v3" />
    </svg>
  );
}
function PopularZakatGoldIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v10M9.5 9.3c0-1.3 1.1-2.3 2.5-2.3s2.5 1 2.5 2c0 2.3-5 1.7-5 4 0 1 1.1 2 2.5 2s2.5-1 2.5-2.3" />
    </svg>
  );
}

// Nov 24 2026: this showcase used to be 5 generic off-topic utilities
// (document summarizer, PDF table extractor, image compressor, JSON
// formatter, password generator — all `noIndex: true` as of the
// 844a12e topical-focus cleanup) plus 1 finance tool. noindexing those
// pages stops Google from indexing *them*, but did nothing to stop
// this homepage showcase from still prominently linking to them —
// exactly the "pure finance site" inconsistency an AdSense reviewer
// (or any visitor) sees on the homepage itself, regardless of what's
// in Google's index. All 6 are now genuine finance calculators.
const POPULAR_TOOLS = [
  { href: "/tools/retirement-calculator", titleKey: "popularTool1Title", descKey: "popularTool1Desc", Icon: PopularDocSummarizerIcon },
  { href: "/tools/loan-emi-tax-calculator", titleKey: "popularTool2Title", descKey: "popularTool2Desc", Icon: PopularPdfTableIcon },
  { href: "/tools/compound-interest-calculator", titleKey: "popularTool3Title", descKey: "popularTool3Desc", Icon: PopularCompoundGrowthIcon },
  { href: "/tools/401k-vs-roth-ira-calculator", titleKey: "popularTool4Title", descKey: "popularTool4Desc", Icon: PopularCompareColumnsIcon },
  { href: "/tools/net-worth-tracker", titleKey: "popularTool5Title", descKey: "popularTool5Desc", Icon: PopularNetWorthIcon },
  { href: "/tools/zakat-calculator", titleKey: "popularTool6Title", descKey: "popularTool6Desc", Icon: PopularZakatGoldIcon },
];

/** Homepage-only "Popular Tools & Utilities" showcase — 6 of the most
 * useful client-side tools, surfaced directly on the homepage (rather
 * than requiring a click through to /tools) to pull engaged visitors
 * into a tool before they bounce. Cards share the same hover-lift
 * treatment as the rest of the homepage's dark ecosystem cards. */
export function PopularToolsSection() {
  const { t } = useLanguage();
  return (
    <section
      aria-labelledby="popular-tools-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <h2 id="popular-tools-heading" className="text-lg font-bold text-slate-900">
        {t("popularToolsTitle")}
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">{t("popularToolsDesc")}</p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {POPULAR_TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card-hover"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
              <tool.Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-3 text-base font-bold text-slate-900">{t(tool.titleKey)}</h3>
            <p className="mt-1.5 text-sm text-slate-600">{t(tool.descKey)}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
              {t("popularToolsCta")} <CtaArrow />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function UnifiedSuiteSection() {
  const { t } = useLanguage();
  return (
    <section
      aria-labelledby="unified-suite-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <h2 id="unified-suite-heading" className="text-lg font-bold text-slate-900">
        {t("unifiedTitle")}
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">{t("unifiedDesc")}</p>

      <div className="mt-5 grid grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-2xl border border-blue-500/40 bg-slate-900 p-6 text-white shadow-card">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/40 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-300">
            {t("step1Label")}
          </span>
          <h3 className="mt-3 text-xl font-bold">{t("step1Title")}</h3>
          <p className="mt-2 text-sm text-slate-300">{t("step1Desc")}</p>
          <Link
            href="/converters"
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-400"
          >
            {t("step1Cta")} <CtaArrow />
          </Link>
        </div>

        <div
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-white text-blue-500 shadow-card lg:flex"
          aria-hidden="true"
        >
          <CtaArrow />
        </div>

        <div className="rounded-2xl border border-blue-500/40 bg-slate-900 p-6 text-white shadow-card">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/40 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-300">
            {t("step2Label")}
          </span>
          <h3 className="mt-3 text-xl font-bold">{t("step2Title")}</h3>
          <p className="mt-2 text-sm text-slate-300">{t("step2Desc")}</p>
          <Link
            href="/calculators"
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-400"
          >
            {t("step2Cta")} <CtaArrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function AcademyRoadmapSection() {
  const { t } = useLanguage();
  // Real per-browser progress (hooks/useAcademyProgress.js) rather than
  // a hardcoded "levels 2-5 are always locked" display — see the
  // ACADEMY_LEVELS comment above for why. Before hydration this reads
  // as the same safe default as before (Level 1 unlocked, the rest
  // not), so there's no SSR/client markup mismatch.
  const { isLevelUnlocked } = useAcademyProgress();

  return (
    <section
      aria-labelledby="academy-roadmap-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="academy-roadmap-heading" className="text-lg font-bold text-slate-900">
            {t("academyRoadmapTitle")}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">{t("academyRoadmapDesc")}</p>
        </div>
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500 bg-white px-4 py-2 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50"
        >
          {t("academyStartLearning")} <CtaArrow />
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {ACADEMY_LEVELS.map((level) => {
          const locked = !isLevelUnlocked(level.levelId);
          return (
            <div
              key={level.order}
              className="relative overflow-hidden rounded-2xl border border-blue-500/40 bg-slate-900 p-5 text-white shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className={`h-2 w-2 rounded-full ${ACADEMY_THEME_DOT[level.theme]}`} />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {t("levelWord")} {level.order}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold">{t(level.titleKey)}</h3>
              <p className="mt-1 text-xs text-slate-400">{t(level.subKey)}</p>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="text-slate-400">{t("quizCheckpoint")}</span>
                {locked ? (
                  <span className="font-semibold text-amber-400">{t("locked")}</span>
                ) : (
                  <span className="font-semibold text-emerald-400">{t("unlocked")}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Academy-honesty fix (User-First Product Audit) — "Locked" above
          describes the sequential Master Path only; every level's
          actual lessons are already written and freely browsable right
          now via the Academy's category tracks, so this teaser
          shouldn't read as "4 of 5 levels aren't built yet." */}
      <p className="mt-3 text-xs text-slate-400">
        &ldquo;{t("locked")}&rdquo; applies to the guided Master Path only — every level&apos;s
        lessons are already live and browsable anytime via the Academy&apos;s category tracks.
      </p>
    </section>
  );
}

// Nov 9 2026 round: the GSC audit found the homepage — almost
// certainly the most frequently crawled page on the whole site — had
// NO link into /blog at all. New guides were technically reachable
// (sitemap.xml, the /blog index, and each post's auto-generated
// "related posts" list all already included them), but "technically
// reachable" and "fed crawl priority from the site's highest-traffic
// page" are different things, and the 4 newest pillar guides had zero
// of the latter. This closes that gap generically — it always shows
// the most recently published posts, not just today's 4, so it keeps
// doing this job for whatever gets published next, not only this
// batch.
//
// English-only heading copy, deliberately not run through t(): the
// guides themselves (lib/blogPosts.js) are English-only content, same
// as EcosystemStructuredData elsewhere on this page — see that
// component's own header comment for the established precedent.
export function LatestGuidesSection() {
  const latestGuides = [...BLOG_POSTS]
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 4);

  if (latestGuides.length === 0) return null;

  return (
    <section
      aria-labelledby="latest-guides-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="latest-guides-heading" className="text-lg font-bold text-slate-900">
            Latest Guides
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Fresh, deep-dive personal finance guides — straight from the newest additions to the OmniFin Academy.
          </p>
        </div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500 bg-white px-4 py-2 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50"
        >
          View all guides <CtaArrow />
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {latestGuides.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-lg"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
              {post.category}
            </span>
            <h3 className="mt-2 line-clamp-2 text-sm font-bold text-slate-900">{post.title}</h3>
            <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">{post.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function MarketCommunitySection() {
  const { t } = useLanguage();
  // Nov 24 2026: dropped the 3rd card, which linked to /community — a
  // noindexed, empty page (same AdSense-optics problem as
  // PopularToolsSection above: noindex doesn't stop a homepage
  // showcase from still promoting the page). card3Title/Desc/Cta stay
  // in lib/i18n/translations.js, just unused now, rather than ripping
  // out 17 languages' worth of strings for a 2-line change.
  const PREVIEW_CARDS = [
    { titleKey: "card1Title", descKey: "card1Desc", ctaKey: "card1Cta", href: "/market-analysis", kind: "chart" },
    { titleKey: "card2Title", descKey: "card2Desc", ctaKey: "card2Cta", href: "/market-analysis", kind: "sentiment" },
  ];

  return (
    <section
      aria-labelledby="market-community-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <h2 id="market-community-heading" className="text-lg font-bold text-slate-900">
        {t("marketCommunityTitle")}
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">{t("marketCommunityDesc")}</p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PREVIEW_CARDS.map((card) => (
          <Link
            key={card.titleKey}
            href={card.href}
            className="group overflow-hidden rounded-2xl border border-blue-500/40 bg-slate-900 text-white shadow-card transition-shadow hover:shadow-card-hover"
          >
            <div className="flex h-24 items-end gap-1 bg-gradient-to-br from-blue-500/20 via-slate-900 to-slate-900 p-4">
              {card.kind === "chart" && (
                <>
                  {[40, 65, 50, 80, 60, 90, 70].map((h, i) => (
                    <span key={i} className="w-full rounded-t bg-blue-400/70" style={{ height: `${h}%` }} />
                  ))}
                </>
              )}
              {card.kind === "sentiment" && (
                <div className="flex w-full items-center gap-2">
                  <div className="h-2 flex-1 rounded-full bg-white/10">
                    <div className="h-2 w-2/3 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400">{t("bullish")}</span>
                </div>
              )}
            </div>

            <div className="p-5">
              <h3 className="text-base font-bold">{t(card.titleKey)}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{t(card.descKey)}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 group-hover:text-blue-300">
                {t(card.ctaKey)} <CtaArrow />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function CurrencyChips({ items }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item.code}
          title={item.name}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"
        >
          {item.flag && <span aria-hidden="true">{item.flag}</span>}
          {item.code}
        </span>
      ))}
    </div>
  );
}

export function SupportedCurrencies() {
  const { t } = useLanguage();
  const currencyCount = CURRENCIES.length;
  const cryptoCount = CRYPTO_ASSETS.length;

  return (
    <section id="rates" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h2 className="text-lg font-bold text-slate-900">{t("supportedTitle")}</h2>
        <p className="mt-1 text-sm text-slate-500">{t("supportedDesc", { currencyCount, cryptoCount })}</p>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-bold text-slate-900">{t("fiatCurrenciesHeading", { currencyCount })}</h3>
        <CurrencyChips items={CURRENCIES} />
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-bold text-slate-900">{t("cryptoCurrenciesHeading", { cryptoCount })}</h3>
        <CurrencyChips items={CRYPTO_ASSETS.map((c) => ({ code: c.code, name: c.name }))} />
      </div>
    </section>
  );
}
