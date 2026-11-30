// lib/taxFeeCalculators.js
//
// Pure, UI-agnostic math for the Tax & Fee Estimator
// (components/calculators/TaxFeeCalculator.jsx) — the General Public
// persona's one confirmed gap in the Multi-Persona UX & Retention Gap
// Audit (a repo-wide grep for capital gains/tax bracket/withholding
// returned zero matches before this file). Dependency-free, matching
// lib/personalCalculators.js and lib/realEstateCalculators.js.
//
// HONESTY NOTE (same convention as lib/technicalAnalysis.js): real tax
// brackets vary by country, state/province, filing status, and change
// yearly, and this deployment has no live tax-rate API or filing
// jurisdiction selector. Rather than either skip the feature entirely
// or quietly imply a jurisdiction-specific result, this uses a single,
// clearly-labeled set of simplified illustrative US federal brackets
// for the income-tax estimate, and a flat user-entered % for the
// capital-gains/trade-fee estimate — both explicitly disclosed in the
// UI as illustrative, not tax advice.

// AUDIT FIX (2026-11-30): refreshed from the 2024 single-filer figures
// (two tax years stale) to the 2026 single-filer figures — IRS Revenue
// Procedure 2025-32, the brackets that apply to income earned in 2026
// (filed in 2027), left unchanged in rate (still 10/12/22/24/32/35/37%)
// but inflation-adjusted upward by the One Big Beautiful Bill Act.
// Not re-verified live, and not updated automatically for future tax
// years — revisit yearly when the IRS publishes the next Rev. Proc.
const ILLUSTRATIVE_BRACKETS_SINGLE_2026 = [
  { upTo: 12400, rate: 0.1 },
  { upTo: 50400, rate: 0.12 },
  { upTo: 105700, rate: 0.22 },
  { upTo: 201775, rate: 0.24 },
  { upTo: 256225, rate: 0.32 },
  { upTo: 640600, rate: 0.35 },
  { upTo: Infinity, rate: 0.37 },
];

/**
 * Progressive income-tax estimate using the illustrative bracket table
 * above. Returns both the total estimated tax and the "effective"
 * (blended) rate, which is always lower than the top marginal bracket
 * the income reaches — a common point of confusion this surfaces
 * directly rather than leaving to the reader to work out.
 *
 * @param {{annualIncome:number}} params
 */
export function estimateIncomeTax({ annualIncome }) {
  const income = Number(annualIncome);
  if (!Number.isFinite(income) || income < 0) return null;

  let tax = 0;
  let lowerBound = 0;
  let topMarginalRate = 0;

  for (const bracket of ILLUSTRATIVE_BRACKETS_SINGLE_2026) {
    if (income <= lowerBound) break;
    const taxableInThisBracket = Math.min(income, bracket.upTo) - lowerBound;
    tax += taxableInThisBracket * bracket.rate;
    topMarginalRate = bracket.rate;
    lowerBound = bracket.upTo;
    if (income <= bracket.upTo) break;
  }

  const effectiveRatePercent = income > 0 ? (tax / income) * 100 : 0;

  return {
    estimatedTax: tax,
    effectiveRatePercent,
    topMarginalRatePercent: topMarginalRate * 100,
    takeHome: income - tax,
  };
}

/**
 * Flat-rate capital-gains / trade-fee estimate — a simple % the user
 * supplies themselves (their own country's known rate, or a
 * broker/exchange fee %), applied to a gain or trade amount. Kept
 * separate from the bracket-based income estimate above since capital
 * gains rates and trade fees vary far too widely (by country, holding
 * period, asset class, and broker) for any single illustrative table
 * to be meaningfully accurate.
 *
 * @param {{amount:number, ratePercent:number}} params
 */
export function estimateFlatRateFee({ amount, ratePercent }) {
  const amt = Number(amount);
  const rate = Number(ratePercent);
  if (![amt, rate].every(Number.isFinite) || amt < 0 || rate < 0) return null;

  const feeOrTax = amt * (rate / 100);
  return {
    feeOrTax,
    netAmount: amt - feeOrTax,
  };
}
