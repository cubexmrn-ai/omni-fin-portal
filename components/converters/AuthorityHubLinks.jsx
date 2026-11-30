// components/converters/AuthorityHubLinks.jsx
//
// GSC-DRIVEN FIX (Nov 2026 CTR/authority audit): Google's native
// currency-converter SERP widget answers "X to Y" queries directly on
// the results page, which is why this project's converter pages — its
// single highest-impression page type (55,936 impressions / 3mo) —
// sit at a structural 0% CTR regardless of position or title copy
// (two prior title/description rewrites, see app/converters/[pair]/
// page.jsx's Oct 24/26 comments, both confirmed ineffective against
// it). Meanwhile this project's own Zakat-on-tola-gold pages and the
// gold-making-charges blog guide are genuine content/demand matches
// for real queries ("zakat on 1 tola gold", "zakat on gold per tola")
// but rank at position 79-81 and 60 respectively — a ranking problem,
// not a CTR problem, almost certainly held back by weak internal link
// equity (they were previously reachable only via sitemap.xml).
//
// This component is the fix for THAT half of the funnel: every
// converter page that can't win its own click anyway is turned into
// an internal-linking hub that pushes authority toward the pages that
// CAN still win clicks on non-intercepted query shapes. It only
// renders the sections that are actually relevant to the current pair
// (gold/silver pairs get the gold cluster; South Asian/Gulf corridor
// currencies get the Zakat/remittance/tax cluster) — no section is
// shown as generic filler on a pair it doesn't apply to.
import Link from "next/link";
import { FEATURED_ZAKAT_GOLD_AMOUNTS, buildZakatGoldSlug } from "@/lib/pairSlugs";

// The remittance-sending corridor this project's data shows real
// demand for (lib/pairSlugs.js's own Phase 5-9 comments, plus the Nov
// 2026 GSC export: PKR/INR/BDT/LKR/NPR as destination currencies,
// AED/SAR/QAR/KWD/OMR/BHD as the Gulf sending side) — South Asian
// remittance corridor currencies, not an exhaustive currency list.
const SOUTH_ASIAN_CODES = new Set(["PKR", "INR", "BDT", "LKR", "NPR"]);
const GULF_CODES = new Set(["AED", "SAR", "QAR", "KWD", "OMR", "BHD"]);
const METAL_CODES = new Set(["XAU", "XAG"]);

// A representative subset of the 8 Zakat-on-tola-gold amounts (not
// all 8 — this is a contextual cross-sell row, not a sitewide sitemap
// dump) chosen to match the exact query shapes already confirmed in
// the Nov 2026 GSC export ("zakat on 1 tola gold", "...per tola") plus
// the two other amounts most commonly asked about in practice.
const FEATURED_TOLA_SUBSET = [1, 5, 10, 50];

function isGoldSilverPair(fromCode, toCode) {
  return METAL_CODES.has(fromCode) || METAL_CODES.has(toCode);
}

function isRemittanceCorridorPair(fromCode, toCode) {
  const codes = [fromCode, toCode];
  const hasSouthAsian = codes.some((c) => SOUTH_ASIAN_CODES.has(c));
  const hasGulfOrMajor = codes.some(
    (c) => GULF_CODES.has(c) || c === "USD" || c === "GBP" || c === "EUR" || c === "CNY"
  );
  return hasSouthAsian || (hasGulfOrMajor && codes.some((c) => SOUTH_ASIAN_CODES.has(c)));
}

/** @param {{fromCode: string, toCode: string}} props */
export default function AuthorityHubLinks({ fromCode, toCode }) {
  const showGoldCluster = isGoldSilverPair(fromCode, toCode);
  const showRemittanceCluster = isRemittanceCorridorPair(fromCode, toCode) || SOUTH_ASIAN_CODES.has(fromCode) || SOUTH_ASIAN_CODES.has(toCode);

  if (!showGoldCluster && !showRemittanceCluster) return null;

  return (
    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-card">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
        Related Guides &amp; Calculators
      </h2>

      {showGoldCluster && (
        <div className="mt-2">
          <p className="text-xs text-slate-600">
            Working out Zakat on gold, or what you&apos;re really paying for jewellery?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {FEATURED_TOLA_SUBSET.map((tolaAmount) => (
              <Link
                key={tolaAmount}
                href={`/converters/${buildZakatGoldSlug(tolaAmount)}`}
                className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500"
              >
                Zakat on {tolaAmount} Tola Gold →
              </Link>
            ))}
            <Link
              href="/blog/gold-making-charges-karat-purity-guide"
              className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500"
            >
              Gold Making Charges &amp; Karat Purity Guide →
            </Link>
            <Link
              href="/tools/zakat-calculator"
              className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500"
            >
              Full Zakat Calculator →
            </Link>
            <Link
              href="/tools/gold-jewellery-calculator"
              className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500"
            >
              Gold &amp; Jewellery Calculator →
            </Link>
          </div>
        </div>
      )}

      {showRemittanceCluster && (
        <div className={showGoldCluster ? "mt-4 border-t border-emerald-200 pt-4" : "mt-2"}>
          <p className="text-xs text-slate-600">
            Sending money home, or planning around a loan and salary tax deduction?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              href="/tools/loan-emi-tax-calculator"
              className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500"
            >
              Home Loan EMI &amp; Tax Calculator →
            </Link>
            {!(fromCode === "USD" && toCode === "PKR") && (
              <Link
                href="/converters/usd-to-pkr"
                className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500"
              >
                USD to PKR + Remittance Comparison →
              </Link>
            )}
            <Link
              href="/tools/zakat-calculator"
              className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500"
            >
              Zakat Calculator →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
