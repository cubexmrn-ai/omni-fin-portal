"use client";

// components/AboutContent.jsx
//
// Client-side body of app/about/page.jsx, extracted so the page shell
// can keep its `metadata` export (a Server Component requirement)
// while this part uses useLanguage()/t() for translation — same
// server-shell + client-component split used across the rest of the
// site's i18n work (see components/HomeSections.jsx).

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function AboutContent() {
  const { t } = useLanguage();
  return (
    <>
      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <nav className="text-xs text-slate-400">
            {/* Plain "Home", not t("dashboard") — same override and
                same reason as components/Header.jsx's primary nav: that
                i18n key literally translates to "Dashboard" in every
                language, which collides with the real /dashboard page.
                AdSense trust-consistency audit fix (Dec 2026). */}
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-slate-500">{t("about")}</span>
          </nav>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t("aboutTitle")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            {t("aboutSubtitle")}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Brand Entity SEO/LLMO callout — same dark-accent card style
            as the Dashboard/Trading Lab/Community Hub modules (see
            components/dashboard/PresetsCard.jsx etc.) so this reads as
            a deliberate "about the brand itself" block rather than
            just another plain white content section. Text is
            hardcoded (not run through t()) by design — this is a
            literal etymology/entity definition meant to appear
            byte-for-byte identical everywhere it's embedded (this
            page, the footer, llms.txt, and the Organization JSON-LD),
            not a UI label that should vary by viewer language. */}
        <div className="rounded-2xl border border-blue-500/30 bg-slate-900 p-6 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-400">
            Why &ldquo;OmniFin&rdquo;? — Etymology &amp; Mission
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            The name is built from three parts, each one a deliberate scope statement rather than
            a marketing flourish:
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="font-mono text-sm font-bold text-brand-300">Omni-</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                From the Latin <em>omnis</em>, meaning &ldquo;all&rdquo; or &ldquo;universal&rdquo;
                — the promise that this platform isn&apos;t scoped to one market, one currency, or
                one region.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="font-mono text-sm font-bold text-brand-300">Fin</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Financial systems, global markets, and personal wealth — the subject matter every
                tool here ultimately serves, from a household zakat calculation to a trader&apos;s
                position size.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="font-mono text-sm font-bold text-brand-300">Portal</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                A unified digital gateway: browser-based client utilities, AI analysis, real-time
                sentiment, news feeds, price charts, trading journals, and interactive calculators
                — under one roof, not scattered across a dozen single-purpose sites.
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-300">
            Put together, <strong className="text-white">OmniFin Portal</strong> is our mission
            statement as much as our name: a single, universal gateway to the financial tools and
            information people actually need — global in scope, grounded in real financial
            systems and markets, and built to be used, not just browsed.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl space-y-8 px-4 py-10 text-sm leading-relaxed text-slate-600 sm:px-6 lg:px-8">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{t("aboutPurposeHeading")}</h2>
          <p className="mt-2">{t("aboutPurposeIntro")}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>
              <span className="font-medium text-slate-700">{t("aboutConvertersLabel")}</span>{" "}
              {t("aboutConvertersDesc")}
            </li>
            <li>
              <span className="font-medium text-slate-700">{t("aboutCalculatorsLabel")}</span>{" "}
              {t("aboutCalculatorsDesc")}
            </li>
            <li>
              <span className="font-medium text-slate-700">{t("aboutEducationLabel")}</span>{" "}
              {t("aboutEducationDesc")}
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">{t("aboutMandateHeading")}</h2>
          <p className="mt-2">
            {t("aboutMandateBefore")}
            <Link
              href="/disclaimer"
              className="font-medium text-brand-600 hover:text-brand-700"
            >
              {t("aboutMandateLinkText")}
            </Link>
            {t("aboutMandateAfter")}
          </p>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">{t("aboutTransparencyHeading")}</h2>
          <p className="mt-2">{t("aboutTransparencyIntro")}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>{t("aboutTransparencyRates")}</li>
            <li>{t("aboutTransparencyAnalysis")}</li>
            <li>{t("aboutTransparencySimulated")}</li>
            <li>{t("aboutTransparencyNews")}</li>
          </ul>
        </div>

        {/* AUDIT FIX (Nov 2026 YMYL/trust pass): named editorial team +
            methodology note, requested by the same audit pass that
            added the matching byline to every /blog/[slug] post and
            the "OmniFin Editorial & Market Research Team" entity to
            the site's Article/Organization JSON-LD
            (components/SiteStructuredData.jsx,
            components/blog/BlogPostStructuredData.jsx). Hardcoded
            (not run through t()) by the same convention as the "Why
            OmniFin?" callout above — this is brand/trust identity
            text meant to read identically everywhere it appears, not
            a UI label that should vary by viewer language. No
            fabricated individual names, degrees, or licenses are
            claimed here — only what's actually true: a named internal
            team and a real, describable review process. */}
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Editorial Team &amp; Methodology
          </h2>
          <p className="mt-2">
            Guides and market notes on OmniFin Portal are researched, written, and reviewed by the{" "}
            <strong className="font-semibold text-slate-700">
              OmniFin Editorial &amp; Market Research Team
            </strong>{" "}
            — the people behind this site, not a byline borrowed from elsewhere. We are not
            licensed financial advisors, and nothing here is individualized financial advice (see
            our{" "}
            <Link href="/disclaimer" className="font-medium text-brand-600 hover:text-brand-700">
              disclaimer
            </Link>
            ) — our job is to get the numbers right and explain them plainly.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>
              Every formula, rate, and calculation referenced in a guide is one already used live
              elsewhere on this site (our converters and calculators), not re-derived or invented
              for that article.
            </li>
            <li>
              Figures pulled from an outside source (a central bank report, a market data
              provider, a third-party video) are attributed to that source and flagged as such,
              rather than presented as OmniFin&apos;s own first-party research.
            </li>
            <li>
              {/* AdSense "Low Value Content" / YMYL trust-consistency
                  audit fix (Dec 2026): this used to assert every guide
                  shows a "Reviewed and updated" date, but
                  app/blog/[slug]/page.jsx's byline (by design) only
                  displays that specific label once a guide's updatedAt
                  actually diverges from its publishedAt — until a
                  guide is genuinely revised, its byline honestly shows
                  "Reviewed against OmniFin's own live market data
                  before publishing" instead. Reworded to describe both
                  real states rather than promising a label a reviewer
                  won't currently find on any guide. */}
              Guides are reviewed for accuracy against current data before publishing — see each
              guide&apos;s own byline — and revisited, with a visible &ldquo;Reviewed and
              updated&rdquo; date, whenever the underlying numbers move meaningfully.
            </li>
            <li>
              AI-assisted analysis and simulated figures are always labeled as such, never
              presented as a live data feed or a human analyst&apos;s call — see the Transparency
              section above.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">{t("aboutCommunityHeading")}</h2>
          <p className="mt-2">{t("aboutCommunityDesc")}</p>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">{t("aboutQuestionsHeading")}</h2>
          <p className="mt-2">
            {t("aboutQuestionsBefore")}
            <Link
              href="/privacy"
              className="font-medium text-brand-600 hover:text-brand-700"
            >
              {t("aboutPrivacyLinkText")}
            </Link>
            {t("aboutQuestionsAnd")}
            <Link
              href="/terms"
              className="font-medium text-brand-600 hover:text-brand-700"
            >
              {t("aboutTermsLinkText")}
            </Link>
            {t("aboutQuestionsAfter")}
          </p>
        </div>
      </section>
    </>
  );
}
