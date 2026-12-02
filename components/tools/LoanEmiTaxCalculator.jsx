"use client";

// components/tools/LoanEmiTaxCalculator.jsx
//
// Loan / EMI & Salary Tax Calculator — Household/Novice persona,
// Product & UX Audit item #2. Two pure, formula-driven modes (see
// lib/loanCalculators.js) — no live data needed for either, so this
// component makes zero network calls. Same two-tab shape as
// components/calculators/TaxFeeCalculator.jsx, so a person who's used
// that tool already recognizes the pattern here.

import { useMemo, useState } from "react";
import { calculateLoanEmi, estimateSalaryTaxPK } from "@/lib/loanCalculators";
import { useTrackCalculation } from "@/hooks/useTrackCalculation";
import { formatNumber as formatNumberSafe } from "@/lib/formatNumber";
import { exportRowsAsCsv } from "@/lib/journalExport";

function formatNumber(value, decimals = 2) {
  return formatNumberSafe(value, { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
}

export default function LoanEmiTaxCalculator() {
  const [mode, setMode] = useState("emi"); // emi | tax

  const [loanAmount, setLoanAmount] = useState(2000000);
  const [annualRate, setAnnualRate] = useState(12);
  const [tenureYears, setTenureYears] = useState(5);

  const [annualIncome, setAnnualIncome] = useState(1800000);

  const emiResult = useMemo(
    () => calculateLoanEmi({ loanAmount, annualRatePercent: annualRate, tenureYears }),
    [loanAmount, annualRate, tenureYears]
  );
  const taxResult = useMemo(() => estimateSalaryTaxPK({ annualIncome }), [annualIncome]);

  // AUDIT FIX (2026-11-30): exports the full month-by-month schedule
  // (lib/loanCalculators.js's monthlySchedule) as CSV — the schedule
  // was already computed for the on-page yearly preview table but
  // previously had no way to leave the page.
  function handleExportSchedule() {
    if (!emiResult?.monthlySchedule?.length) return;
    exportRowsAsCsv(
      "omnifin-loan-amortization-schedule",
      ["month", "year", "installment", "principalPortion", "interestPortion", "remainingBalance", "cumulativeInterest"],
      emiResult.monthlySchedule,
      ["Month", "Year", "Installment", "Principal", "Interest", "Remaining Balance", "Cumulative Interest"]
    );
  }

  // Analytics: one debounced `calculate_emi` GA4 event per settled
  // result, for whichever mode (EMI or tax) is active (see
  // hooks/useTrackCalculation.js).
  useTrackCalculation(
    "calculate_emi",
    mode === "emi"
      ? (emiResult ? `emi:${loanAmount}:${annualRate}:${tenureYears}` : null)
      : (taxResult ? `tax:${annualIncome}` : null),
    {
      tool_name: "loan_emi_tax_calculator",
      mode,
      tenure_years: mode === "emi" ? tenureYears : null,
    }
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
      <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
        <h2 className="text-sm font-bold text-slate-900">Loan / EMI &amp; Salary Tax Calculator</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Monthly loan installment, or a quick salary-tax estimate — not financial or tax advice.
        </p>
      </div>

      <div className="flex gap-2 border-b border-slate-100 bg-white px-4 pt-3">
        {[
          { id: "emi", label: "Loan / EMI" },
          { id: "tax", label: "Salary Tax (Pakistan)" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === tab.id
                ? "bg-brand-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "emi" ? (
        <>
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Loan Amount</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Annual Interest Rate (%)</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={annualRate}
                onChange={(e) => setAnnualRate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Tenure (years)</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={tenureYears}
                onChange={(e) => setTenureYears(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </label>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
            {emiResult ? (
              <>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div className="rounded-lg bg-white px-3 py-2.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Monthly EMI
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-brand-700">
                      {formatNumber(emiResult.emi)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white px-3 py-2.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Total Interest
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-rose-600">
                      {formatNumber(emiResult.totalInterestPaid)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white px-3 py-2.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Total Repayment
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-slate-900">
                      {formatNumber(emiResult.totalPayment)}
                    </p>
                  </div>
                </div>

                {/* Commit 2 ("what this means for you" decision takeaway) —
                    the three stat cards above were previously the whole
                    story; this frames what the interest cost actually
                    buys/costs in plain terms. */}
                <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                  <p className="font-semibold">What this means for you</p>
                  <p className="mt-1 leading-relaxed">
                    Over the life of this loan, interest alone adds up to{" "}
                    {Number(loanAmount) > 0
                      ? `${Math.round((emiResult.totalInterestPaid / Number(loanAmount)) * 100)}%`
                      : "a significant share"}{" "}
                    on top of what you borrowed — you&apos;ll repay {formatNumber(emiResult.totalPayment)} in
                    total for a {formatNumber(loanAmount)} loan.
                  </p>
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                    <li>A shorter tenure raises the monthly EMI but cuts total interest sharply — try a few tenures above to compare.</li>
                    <li>Even one extra EMI payment a year toward principal can shave real time off the schedule.</li>
                    <li>Compare this rate against other lenders before committing — a point or two of rate moves the total a lot.</li>
                  </ul>
                </div>

                {emiResult.schedule.length > 0 && (
                  <>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Yearly schedule
                      </span>
                      <button
                        type="button"
                        onClick={handleExportSchedule}
                        className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700 transition-colors hover:bg-brand-100"
                      >
                        Download full schedule (CSV)
                      </button>
                    </div>
                    <div className="mt-1.5 max-h-40 overflow-y-auto rounded-lg border border-slate-200">
                      <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-slate-100 text-slate-600">
                          <tr>
                            <th className="px-3 py-1.5 text-left font-semibold">Year</th>
                            <th className="px-3 py-1.5 text-right font-semibold">Remaining Balance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {emiResult.schedule.map((row) => (
                            <tr key={row.year}>
                              <td className="px-3 py-1.5 text-slate-600">{row.year}</td>
                              <td className="px-3 py-1.5 text-right text-slate-900">
                                {formatNumber(row.remainingBalance, 0)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-400">Enter valid, positive numbers above.</p>
            )}
            <p className="mt-2 text-[11px] text-slate-400">
              Standard fixed-rate amortization — your actual lender may charge processing fees,
              insurance, or a variable rate not reflected here. For informational purposes only.
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 p-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Annual Taxable Income (PKR)</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </label>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
            {taxResult ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-lg bg-white px-3 py-2.5 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Estimated Tax
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-rose-600">
                    {formatNumber(taxResult.estimatedTax)} PKR
                  </p>
                </div>
                <div className="rounded-lg bg-white px-3 py-2.5 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Effective Rate
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-slate-900">
                    {formatNumber(taxResult.effectiveRatePercent, 1)}%
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    vs. {formatNumber(taxResult.topMarginalRatePercent, 0)}% top slab
                  </p>
                </div>
                <div className="rounded-lg bg-white px-3 py-2.5 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Take-Home
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-emerald-700">
                    {formatNumber(taxResult.takeHome)} PKR
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">Enter a valid annual income above.</p>
            )}
            <p className="mt-2 text-[11px] text-slate-400">
              Illustrative Pakistan FY2026-27 salaried-individual slabs only — no withholding,
              rebates, or non-salaried rates included, and slabs change every fiscal year. For an
              actual filing, use FBR&apos;s own calculator or a tax professional.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
