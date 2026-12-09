import Link from "next/link";
import LoanEmiTaxCalculator from "@/components/tools/LoanEmiTaxCalculator";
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

// Nov 2 2026 GSC round: "what is home loan emi" surfaced at position
// 12 — a genuine definitional-intent query (not widget-capped like a
// currency pair) that the old calculator-framed title didn't directly
// answer. Title/description/H1 now lead with the plain-language
// definition itself before the calculator value prop, same pattern as
// the /market-analysis CTR fix earlier this round.
export const metadata = {
  ...buildMetadata({
    title: "What Is Home Loan EMI? Free EMI & Salary Tax Calculator | OmniFin Portal",
    description:
      "Home loan EMI is your fixed monthly payment (principal + interest). Calculate yours free, plus a year-by-year payoff schedule and a Pakistan salary tax estimate.",
    path: "/tools/loan-emi-tax-calculator",
  }),
  keywords: [
    "loan EMI calculator",
    "EMI calculator Pakistan",
    "salary tax calculator Pakistan",
    "income tax calculator Pakistan",
    "monthly installment calculator",
    "personal loan calculator",
  ],
};

const FAQS = [
  {
    question: "What is EMI and how is it calculated?",
    answer:
      "EMI (Equated Monthly Installment) is a fixed monthly payment that pays off a loan's principal and interest over a set tenure, using the standard amortization formula. Early payments are weighted more toward interest; later payments pay down more principal.",
  },
  {
    question: "Does this account for processing fees or insurance?",
    answer:
      "No — this calculates the pure principal-and-interest amortization. Your actual lender may add processing fees, insurance premiums, or a variable (not fixed) rate, which would change your real monthly payment.",
  },
  {
    question: "How accurate is the salary tax estimate?",
    answer:
      "It uses the illustrative Pakistan FY2026-27 salaried-individual tax slabs, with no withholding, rebates, or non-salaried rates applied, and tax slabs change every fiscal year. For an actual filing, use FBR's own calculator or a tax professional.",
  },
];

export default function LoanEmiTaxCalculatorPage() {
  return (
    <>
      <ToolStructuredData
        path="/tools/loan-emi-tax-calculator"
        name="OmniFin Loan EMI & Salary Tax Calculator"
        description="A free loan EMI calculator with a year-by-year amortization schedule, plus an illustrative Pakistan salaried-individual income tax estimate."
        featureList={[
          "Fixed-rate loan EMI calculation",
          "Year-by-year amortization schedule",
          "Total interest and total repayment",
          "Illustrative Pakistan salary tax estimate",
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
            <span className="text-slate-500">Loan EMI &amp; Salary Tax</span>
          </nav>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            What Is Home Loan EMI? Free EMI &amp; Salary Tax Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Home loan EMI is your fixed monthly payment covering both principal and interest.
            Calculate yours free, plus a quick Pakistan salary-tax estimate — two of the
            most-searched household finance calculators, in one tool.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* GSC-backed AEO fix (Dec 2026 forensic audit, Tier 2): this
            page ranks position 12 for the pure definitional query "what
            is home loan emi" — real striking-distance demand, no Google
            answer-box competing with it (unlike a currency pair) — but
            the AeoCallout below used to sit after the calculator, the ad
            slot, and ~700 words of prose, directly contradicting its own
            component doc comment ("rendered at the very top... ahead of
            any other content, so an AI answer engine or a zero-click
            search snippet can lift a complete, self-contained answer").
            Moved here, immediately under the H1, and tightened from
            ~85 words to a snippet-length ~45-word direct answer — the
            formula/tax-estimate detail it used to carry stays covered
            in the full explainer prose below. */}
        <AeoCallout answer="A home loan EMI (Equated Monthly Installment) is the fixed amount you pay each month toward a loan — covering both interest and principal — until it's fully repaid. It's calculated from your loan amount, interest rate, and tenure using the standard amortization formula, the same one this calculator uses." />

        <div className="mt-6">
          <LoanEmiTaxCalculator />
        </div>

        <FinancialDisclaimerNote className="mt-4" />

        {/* AdSense & Monetization Readiness: below the main calculation
            result, above the explainer content — see components/AdSlot.jsx. */}
        <AdSlot slot="" label="Advertisement" minHeight={100} className="my-6" />

        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600 shadow-card">
          <h2 className="text-base font-bold text-slate-900">
            Understanding your EMI — and what it leaves out
          </h2>
          <p className="mt-3">
            Every fixed-rate loan — a home loan, a car loan, a personal loan — reduces to the same
            formula: <strong>EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ − 1)</strong>, where P is the principal
            you borrow, r is the monthly interest rate (annual rate ÷ 12), and n is the total number
            of monthly installments. The result is a single, unchanging monthly payment for the
            full tenure — but what&apos;s inside that payment shifts dramatically over time.
          </p>
          <p className="mt-3">
            <strong>Worked example:</strong> a Rs. 5,000,000 home loan at a 15% annual rate over a
            20-year (240-month) tenure works out to an EMI of about <strong>Rs. 65,839/month</strong>.
            Over those 20 years you&apos;d pay roughly Rs. 15,801,475 in total — more than double the
            original Rs. 5,000,000 principal, with about Rs. 10,801,475 of that being interest alone.
            Use the calculator above with your own numbers; this is illustrative, not a quote from
            any specific lender.
          </p>
          <p className="mt-3">
            In the first year of a long-tenure loan, most of each EMI goes toward interest, not
            principal — the bank is paid first on the money it&apos;s still owed. As the outstanding
            balance shrinks year over year, a growing share of the same fixed payment finally starts
            paying down principal. That&apos;s why making extra payments early in a loan&apos;s life saves
            far more total interest than the same extra payment made in year 10 — the earlier a
            rupee of principal disappears, the more years of interest it was going to generate.
          </p>
          <p className="mt-3">
            This calculator shows that full year-by-year split — the amortization schedule — so you
            can see exactly how much of each year&apos;s payments is interest versus principal, and how
            much you&apos;ll have paid the bank in total by the end of the tenure versus what you
            actually borrowed. What it deliberately doesn&apos;t do is add a lender&apos;s processing fee,
            mandatory insurance premium, or a floating/variable rate that changes mid-tenure — all
            of which are common in real loan offers and all of which your actual lender, not this
            calculator, sets.
          </p>
          <p className="mt-3">
            The salary tax side uses Pakistan&apos;s FY2026-27 salaried-individual slab rates as a
            quick, illustrative estimate of take-home pay — useful for sanity-checking whether a
            loan&apos;s EMI fits comfortably inside your monthly income before you apply. It applies no
            withholding adjustments, zakat, provident fund deductions, or non-salaried (business)
            rates, and Pakistan&apos;s tax slabs are revised almost every fiscal year in the federal
            budget — so treat the figure here as a planning estimate, not a filing number, and
            confirm the current year&apos;s slabs with FBR or a tax professional before relying on it.
          </p>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Formula used:</p>
            <p className="mt-1 font-mono text-xs text-slate-700">
              EMI = P × r × (1 + r)ⁿ / ((1 + r)ⁿ − 1)
            </p>
            <p className="mt-4 text-sm font-semibold text-slate-900">Key terms:</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>P = loan principal borrowed</li>
              <li>r = monthly interest rate (annual rate ÷ 12)</li>
              <li>n = total number of monthly installments (tenure)</li>
              <li>Tax estimate basis: Pakistan FY2026-27 salaried-individual slabs</li>
            </ul>
          </div>
        </div>

        <FAQAccordion
          title="Loan EMI &amp; Salary Tax — Guide &amp; FAQs"
          subtitle="How amortization works, and what the tax estimate does and doesn't cover."
          items={FAQS}
        />

        {/* AUDIT FIX (2026-11-30): bidirectional internal linking. */}
        <RelatedTools
          items={[
            { href: "/blog/mortgage-auto-loan-amortization-guide", label: "Mortgage, Auto Loan & EMI: The Complete Guide" },
            { href: "/tools/gold-jewellery-calculator", label: "Gold & Jewellery Calculator" },
            { href: "/calculators", label: "All Calculators" },
            { href: "/tools", label: "All Household Tools" },
          ]}
        />
      </section>
    </>
  );
}
