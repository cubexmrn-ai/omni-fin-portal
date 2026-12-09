import Link from "next/link";
import GoldJewelleryCalculator from "@/components/tools/GoldJewelleryCalculator";
import ToolStructuredData from "@/components/tools/ToolStructuredData";
import FAQAccordion from "@/components/FAQAccordion";
import AdSlot from "@/components/AdSlot";
import FinancialDisclaimerNote from "@/components/FinancialDisclaimerNote";
import AeoCallout from "@/components/blog/AeoCallout";
import RelatedTools from "@/components/tools/RelatedTools";
import { buildMetadata } from "@/lib/pageMetadata";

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

// GSC-backed AEO consolidation (Dec 2026 forensic audit, Tier 3): the
// Queries export shows three distinct but related phrasings all
// converging on this one page with no dedicated content for any of
// them — "gold calculator" (pos 86.67), "gold price calculator" (pos
// 79), and "gold sell price calculator" (pos 82.73) — plus a separate
// question-query, "how to calculate gold making charges" (pos 84.67).
// Rather than spin up competing pages for each phrasing (which would
// just cannibalize this one), title/description/H1/FAQ below now
// explicitly cover buying AND selling gold, and the making-charges
// question is answered in its own exact phrasing in the FAQ (which
// ToolStructuredData already turns into FAQPage JSON-LD from the same
// FAQS array below — ensuring every page here is "one dedicated page,
// clearly broader, still singular.")
export const metadata = {
  ...buildMetadata({
    title: "Gold Price & Making-Charges Calculator (Buy or Sell) | OmniFin Portal",
    description:
      "Free gold calculator — live gold price by tola, gram or karat for buying new jewellery (making charges, GST/VAT) or selling/exchanging old gold at today's rate. Built for South Asian & Gulf users.",
    path: "/tools/gold-jewellery-calculator",
  }),
  keywords: [
    "gold calculator",
    "gold price calculator",
    "gold sell price calculator",
    "gold jewellery calculator",
    "making charges calculator",
    "gold rate calculator with making charges",
    "tola gold price today",
    "old gold exchange calculator",
    "gold GST calculator",
  ],
};

const FAQS = [
  {
    question: "What are gold \"making charges\"?",
    answer:
      "Making charges are the jeweller's labour cost for crafting the piece — charged either as a percentage of the gold's spot value, or as a flat amount per gram/tola. They're added on top of the raw gold value, before tax.",
  },
  {
    question: "Why is the price here different from what my jeweller quotes?",
    answer:
      "This calculator uses the live international gold spot price converted to your currency. Local jewellers may price slightly above or below spot depending on their own sourcing costs, and their making-charge % and GST/VAT rate are set by them — enter your own jeweller's actual figures for an accurate quote.",
  },
  {
    question: "How does the old-gold exchange credit work?",
    answer:
      "When you trade in old jewellery, a jeweller rarely credits 100% of its fresh spot value — a buyback percentage (commonly 90-98%) accounts for wastage, re-refining, and purity testing. Enter your jeweller's own buyback percentage for an accurate exchange credit.",
  },
  {
    question: "What's the difference between 24K, 22K and 18K gold?",
    answer:
      "Karat measures gold purity: 24K is 99.9% pure gold, 22K is 91.67% pure, and 18K is 75% pure, with the remainder made up of other metals for durability. Lower-karat gold is priced lower per unit weight than 24K, proportional to its purity.",
  },
  {
    question: "How do I calculate gold making charges?",
    answer:
      "Making charges are calculated either as a percentage of the gold's spot value (commonly 8-25%, set by the jeweller) or as a flat rate per gram or tola. Enter your weight, karat, and either style of making charge above — this calculator adds it to the gold value automatically, before tax.",
  },
  {
    question: "How do I calculate what my gold is worth to sell?",
    answer:
      "Selling or exchanging old gold works from the same live spot price, but with a buyback discount applied — jewellers typically credit 90-98% of fresh spot value to cover re-refining and purity-testing costs, not the full rate. Enter your gold's weight and karat above and use the old-gold exchange field to see an estimated sell/exchange value.",
  },
];

export default function GoldJewelleryCalculatorPage() {
  return (
    <>
      <ToolStructuredData
        path="/tools/gold-jewellery-calculator"
        name="OmniFin Gold & Jewellery Making-Charges Calculator"
        description="A free gold jewellery price calculator: live gold spot value by weight unit and karat, plus making charges, GST/VAT, and an old-gold exchange credit."
        featureList={[
          "Live gold spot pricing by tola, gram, troy ounce or kilogram",
          "Karat purity adjustment (24K/22K/21K/18K)",
          "Making charges — percentage or flat",
          "GST / VAT estimate",
          "Old-gold exchange buyback credit",
        ]}
        faqs={FAQS}
      />

      <section className="border-b border-slate-200 bg-gradient-to-b from-brand-50 via-white to-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <nav className="text-xs text-slate-400">
            <Link href="/tools" className="hover:text-brand-600">
              Household Tools
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-slate-500">Gold &amp; Jewellery Calculator</span>
          </nav>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Gold Price &amp; Making-Charges Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            One free gold calculator, two directions: what a new piece actually costs to buy — live
            gold value, making charges, GST/VAT — or what your old gold is worth to sell or exchange
            today, all against the same live spot rate.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* GSC-backed AEO fix (Dec 2026 forensic audit, Tier 3): moved
            up from below the calculator/ad-slot/prose to immediately
            under the H1, matching AeoCallout's own doc comment (meant
            to render "at the very top... ahead of any other content")
            and the same fix already applied to
            /tools/loan-emi-tax-calculator. Answer updated to cover the
            buy/sell consolidation above. */}
        <AeoCallout answer="A gold calculator values gold from its live spot price, weight, and karat purity (22K is 91.6% pure, 18K is 75%). Buying new jewellery adds making charges (8-25% of gold value) and tax; selling or exchanging old gold instead applies a buyback discount, typically 90-98% of fresh spot value." />

        <div className="mt-6">
          <GoldJewelleryCalculator />
        </div>

        <FinancialDisclaimerNote className="mt-4" />

        {/* AdSense & Monetization Readiness: below the main calculation
            result, above the explainer content — see components/AdSlot.jsx. */}
        <AdSlot slot="" label="Advertisement" minHeight={100} className="my-6" />

        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-card">
          <h2 className="text-base font-bold text-slate-900">
            How gold jewellery is actually priced
          </h2>
          <p className="mt-3">
            A jewellery price tag is never just the metal. It starts with the live gold spot
            price — the same international rate that moves every converter and gold calculator on
            this site — then layers on three things a raw spot quote never includes: purity, craft,
            and tax. Together they explain why two shops quoting the &ldquo;same&rdquo; gold rate can hand
            you very different final bills for what looks like an identical piece.
          </p>
          <p className="mt-3">
            <strong>Purity</strong> comes first. Spot price is quoted for 24-karat (99.9% pure)
            gold, but very little everyday jewellery is actually made at 24K — it&apos;s too soft to
            hold its shape in a ring or bangle. South Asian and Gulf jewellery is usually 22K
            (91.67% pure) or 21K, and Western-style pieces are often 18K (75% pure) mixed with
            stronger alloy metals. Each karat step down scales the metal value down proportionally,
            which is why this calculator asks for karat before anything else.
          </p>
          <p className="mt-3">
            <strong>Making charges</strong> are the jeweller&apos;s labour — cutting, soldering,
            polishing, stone-setting — charged either as a percentage of the gold value (commonly
            8-25%, higher for intricate handwork) or as a flat rate per gram or tola. Two jewellers
            selling the same design can set very different making-charge percentages, which is
            usually the single biggest source of price variation between shops — bigger than any
            day-to-day move in the gold rate itself.
          </p>
          <p className="mt-3">
            <strong>Tax</strong> — GST in India, VAT in the Gulf, or a local sales tax elsewhere —
            is then applied on top of metal value plus making charges, not on the metal alone. And
            if you&apos;re trading in old jewellery toward a new piece, the buyback credit almost never
            equals the new piece&apos;s fresh spot value: jewellers typically credit 90-98% of it to
            cover re-refining losses, wastage, and the cost of verifying purity on something they
            didn&apos;t sell you originally.
          </p>
          <p className="mt-3">
            This calculator walks through all four steps — spot value, karat, making charges and
            tax, plus an optional old-gold trade-in — using the same live gold rate the rest of
            OmniFin Portal fetches. None of it replaces your own jeweller&apos;s actual invoice, since
            their making-charge percentage, local premium over spot, and buyback rate are theirs to
            set; it&apos;s here so you can walk in already knowing roughly what a fair number should
            look like.
          </p>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Formula used:</p>
            <p className="mt-1 font-mono text-xs text-slate-700">
              Final Price = (Gold Spot Price × Weight × Karat Purity) + Making Charges + Tax −
              Old-Gold Exchange Credit
            </p>
            <p className="mt-4 text-sm font-semibold text-slate-900">Key rates:</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>24K gold purity: 99.9%</li>
              <li>22K gold purity: 91.67%</li>
              <li>21K gold purity: 87.5%</li>
              <li>18K gold purity: 75%</li>
              <li>Typical making charges: 8–25% of gold value</li>
              <li>Typical old-gold buyback credit: 90–98% of fresh spot value</li>
            </ul>
          </div>
        </div>

        <FAQAccordion
          title="Gold &amp; Jewellery Pricing — Guide &amp; FAQs"
          subtitle="Making charges, old-gold exchange, and karat purity, explained."
          items={FAQS}
        />

        {/* GSC-backed link-equity fix (Dec 2026 forensic audit, Tier 2):
            same rationale as the matching block on
            /tools/zakat-calculator — these 8 pages were orphaned
            relative to the two tool pages whose visitors are most
            likely to want them. */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm font-bold text-slate-900">Zakat on a specific gold holding</p>
          <p className="mt-1 text-sm text-slate-600">
            Already know your gold weight in tola? Jump straight to that amount&apos;s
            nisab-checked Zakat breakdown:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[1, 5, 7.5, 10, 15, 20, 25, 50].map((tola) => (
              <Link
                key={tola}
                href={`/converters/zakat-on-${tola}-tola-gold`}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-brand-600 hover:bg-brand-50"
              >
                {tola} Tola →
              </Link>
            ))}
          </div>
        </div>

        {/* AUDIT FIX (2026-11-30): bidirectional internal linking. */}
        <RelatedTools
          items={[
            { href: "/blog/gold-making-charges-karat-purity-guide", label: "Gold Making Charges: The Complete Guide" },
            { href: "/tools/zakat-calculator", label: "Zakat Calculator" },
            { href: "/calculators", label: "All Calculators" },
            { href: "/tools", label: "All Household Tools" },
          ]}
        />
      </section>
    </>
  );
}
