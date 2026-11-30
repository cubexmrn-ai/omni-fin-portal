// lib/loanCalculators.js
//
// Pure, UI-agnostic math for the Loan / EMI & Salary Tax Calculator
// (components/tools/LoanEmiTaxCalculator.jsx) — the Household / Novice
// persona's #2 gap in the Product & UX Audit: "EMI calculator" and
// "salary tax calculator" are among the single highest-search-volume
// household finance queries in South Asia, and this project previously
// had no loan-amortization tool outside the Real Estate Investor-framed
// Rental Yield & Mortgage Calculator (lib/realEstateCalculators.js),
// and no salary-tax table for the Pakistan/India market this project
// otherwise targets directly (tola/karat gold, PKR/INR currency
// support, Roman Urdu/Urdu/Hindi in the language switcher).
//
// Dependency-free, same convention as lib/personalCalculators.js and
// lib/realEstateCalculators.js — no live data needed for either
// calculator in this file, so both work with zero network calls.
//
// HONESTY NOTE (same bar as lib/taxFeeCalculators.js's illustrative US
// brackets): real salary-tax slabs change every fiscal year and vary
// by filer category (salaried vs. non-salaried) and province. The
// table below is a single, clearly-labeled illustrative reference
// (Pakistan FY2026-27 salaried-individual slabs under the Finance Act
// 2026) — not re-verified live, not auto-updated for future tax years,
// and explicitly disclosed in the UI as illustrative, not tax advice.

/**
 * Standard fixed-rate loan amortization (EMI = Equated Monthly
 * Installment). Same amortization formula as
 * lib/realEstateCalculators.js's calculateMortgage(), kept as its own
 * function here (rather than imported) since a personal/auto/education
 * loan isn't conceptually a mortgage, and this file's household-EMI
 * framing (labels, rounding, a shorter default schedule) is meant to
 * stand alone from that Real Estate Investor-persona tool.
 *
 * @param {{loanAmount:number, annualRatePercent:number, tenureYears:number}} params
 */
export function calculateLoanEmi({ loanAmount, annualRatePercent, tenureYears }) {
  const principal = Number(loanAmount);
  const annualRate = Number(annualRatePercent);
  const years = Number(tenureYears);

  if (![principal, annualRate, years].every(Number.isFinite) || principal <= 0 || years <= 0 || annualRate < 0) {
    return null;
  }

  const monthlyRate = annualRate / 100 / 12;
  const totalMonths = Math.round(years * 12);

  const emi =
    monthlyRate === 0
      ? principal / totalMonths
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1);

  let balance = principal;
  let totalInterestPaid = 0;
  const schedule = [];
  // AUDIT FIX (2026-11-30): full month-by-month schedule, added
  // alongside the existing yearly `schedule` summary (kept as-is —
  // still what the on-page preview table renders) so the Export CSV
  // button below can hand back every installment's principal/interest
  // split, not just the year-end snapshots. Computed once here instead
  // of re-deriving it client-side, so the exported numbers are
  // guaranteed to match what's shown on screen.
  const monthlySchedule = [];

  for (let month = 1; month <= totalMonths; month += 1) {
    const interestPortion = balance * monthlyRate;
    const principalPortion = emi - interestPortion;
    balance = Math.max(0, balance - principalPortion);
    totalInterestPaid += interestPortion;

    monthlySchedule.push({
      month,
      year: Math.ceil(month / 12),
      installment: round(emi, 2),
      principalPortion: round(principalPortion, 2),
      interestPortion: round(interestPortion, 2),
      remainingBalance: round(balance, 2),
      cumulativeInterest: round(totalInterestPaid, 2),
    });

    if (month % 12 === 0 || month === totalMonths) {
      schedule.push({
        year: Math.ceil(month / 12),
        remainingBalance: round(balance, 2),
        cumulativeInterest: round(totalInterestPaid, 2),
      });
    }
  }

  return {
    emi,
    totalPayment: emi * totalMonths,
    totalInterestPaid,
    totalMonths,
    schedule,
    monthlySchedule,
  };
}

// AUDIT FIX (2026-11-30): refreshed from the FY2024-25 table (two
// fiscal years stale) to FY2026-27 — the Finance Act 2026 restructured
// salaried slabs from 6 to 8 bands, cut the 1.2M-2.2M rate (carried
// over unchanged from the FY2025-26 relief budget), cut rates across
// four upper slabs (2.2M-7M), split the old 4.1M+ band into three new
// ones, raised the top-rate threshold from 4.1M to 7M, and abolished
// the prior 9% high-earner surcharge (still not modeled here, same as
// before — see note below). Illustrative only — annual taxable income
// in PKR. Not re-verified live, not updated automatically for future
// fiscal years. Withholding, rebates, and non-salaried slabs are NOT
// modeled.
const PK_SALARY_SLABS_FY2026_27 = [
  { upTo: 600000, rate: 0, fixedAmount: 0 },
  { upTo: 1200000, rate: 0.01, fixedAmount: 0 },
  { upTo: 2200000, rate: 0.11, fixedAmount: 6000 },
  { upTo: 3200000, rate: 0.2, fixedAmount: 116000 },
  { upTo: 4100000, rate: 0.25, fixedAmount: 316000 },
  { upTo: 5600000, rate: 0.29, fixedAmount: 541000 },
  { upTo: 7000000, rate: 0.32, fixedAmount: 976000 },
  { upTo: Infinity, rate: 0.35, fixedAmount: 1424000 },
];

/**
 * Progressive salary-tax estimate for Pakistan salaried individuals,
 * using the illustrative FY2026-27 slab table above. Same "effective
 * vs. top marginal rate" shape as lib/taxFeeCalculators.js's
 * estimateIncomeTax(), so the two tools read consistently if a person
 * uses both.
 *
 * @param {{annualIncome:number}} params
 */
export function estimateSalaryTaxPK({ annualIncome }) {
  const income = Number(annualIncome);
  if (!Number.isFinite(income) || income < 0) return null;

  let bracketIndex = PK_SALARY_SLABS_FY2026_27.findIndex((b) => income <= b.upTo);
  if (bracketIndex === -1) bracketIndex = PK_SALARY_SLABS_FY2026_27.length - 1;

  const bracket = PK_SALARY_SLABS_FY2026_27[bracketIndex];
  const previousUpTo = bracketIndex === 0 ? 0 : PK_SALARY_SLABS_FY2026_27[bracketIndex - 1].upTo;

  const estimatedTax = bracket.fixedAmount + (income - previousUpTo) * bracket.rate;
  const effectiveRatePercent = income > 0 ? (estimatedTax / income) * 100 : 0;

  return {
    estimatedTax,
    effectiveRatePercent,
    topMarginalRatePercent: bracket.rate * 100,
    takeHome: income - estimatedTax,
  };
}

function round(value, decimals) {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}
