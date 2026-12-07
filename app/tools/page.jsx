import Link from "next/link";
import { buildMetadata } from "@/lib/pageMetadata";
import { HOUSEHOLD_TOOLS } from "@/lib/toolsData";

// Nov 3 2026 Vercel ISR-quota round: these calculator pages do no
// server-side data fetching at all (the math runs entirely client-side
// in the "use client" calculator component each page wraps) and have
// no generateStaticParams fan-out — so there's nothing here that ever
// needs to regenerate. Explicit `revalidate = false` locks in that
// already-correct default behavior rather than leaving it as an
// accidental omission a future edit could silently change (e.g. by
// adding a fetch() call without noticing it would start consuming ISR
// writes on every one of this project's /tools/* pages).
export const revalidate = false;

// Dec 2026 de-clutter pass: the "Utility Tools" grid (word counter,
// JSON formatter, case converter, Base64, password generator, image
// compressor, markdown editor, document summarizer, PDF table
// extractor) and its UtilityDropzone entry point moved to /extras.
// Every one of those 9 pages was already `noIndex: true` and already
// excluded from app/sitemap.js's crawl priority (see that file's own
// comment) — this page's own title/description/h1 were still
// advertising them as part of the finance hub, which is exactly the
// inconsistency the User-First Product Audit flagged: a decision made
// at the SEO layer that never reached the page a visitor actually
// sees. This page is now Household Financial Tools only; the icon
// components and UTILITY_TOOLS array that used to live here moved
// to app/extras/page.jsx along with the grid that rendered them.
export const metadata = buildMetadata({
  title: "Free Household Finance Calculators | OmniFin Portal",
  description:
    "Free household finance calculators: gold & jewellery pricing, loan EMI & salary tax, Zakat, savings vs. inflation, retirement, 401(k) vs Roth IRA, compound interest, and net worth. All run instantly in your browser — no sign-up, no upload.",
  path: "/tools",
});

export default function ToolsHubPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-gradient-to-b from-brand-50 via-white to-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <nav className="text-xs text-slate-400">
            {/* AdSense trust-consistency audit fix (Dec 2026): this was
                a bare, non-clickable <span> mislabeled "Dashboard" —
                neither a working link nor an accurate one. */}
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-slate-500">Tools</span>
          </nav>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Free Household Finance Calculators
          </h1>
          {/* Audience framing (User-First Product Audit, Fix/Polish #1):
              a one-line, upfront "this is for you if..." so a visitor
              can self-select against /calculators (the forex/active-
              trading side) in a couple of seconds instead of scrolling
              to find out which page they actually landed on. */}
          <p className="mt-3 max-w-2xl text-sm font-semibold text-brand-700">
            Everyday Personal Finance &amp; Household Money Tools — for loans, savings, Zakat,
            gold, and retirement, not the trading desk.
          </p>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Practical calculators for the decisions most households actually face. Everything
            here runs instantly in your browser: no sign-up, no upload, no wait. Looking for
            forex/trading calculators (lot size, pip value, margin) instead?{" "}
            <Link href="/calculators" className="font-semibold text-brand-600 hover:underline">
              Go to Trading Calculators →
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold text-slate-900">Household Financial Tools</h2>
        <p className="mt-1 text-sm text-slate-500">
          Everyday calculators for the household, not just the trading desk.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {HOUSEHOLD_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="block rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-lg"
            >
              <h3 className="text-base font-bold text-slate-900">{tool.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{tool.description}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-brand-600">
                Open calculator →
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 pt-6 text-sm">
          <Link href="/calculators" className="font-medium text-brand-600 hover:underline">
            Trading &amp; financial calculators
          </Link>
          <Link href="/converters" className="font-medium text-brand-600 hover:underline">
            Currency, metals &amp; crypto converter
          </Link>
          <Link href="/learn" className="font-medium text-brand-600 hover:underline">
            Learn the formulas in OmniFin Academy
          </Link>
          <Link href="/blog" className="font-medium text-brand-600 hover:underline">
            Read the OmniFin Guides
          </Link>
          {/* Deliberately last, smallest emphasis, and not styled as a
              peer of the finance links above — these are the 9
              noIndex'd generic utilities (word counter, JSON
              formatter, etc.), kept reachable for anyone who wants
              them without the finance hub promoting them. */}
          <Link href="/extras" className="font-medium text-slate-400 hover:underline">
            Other free utilities (JSON, images, passwords…)
          </Link>
        </div>
      </section>
    </div>
  );
}
