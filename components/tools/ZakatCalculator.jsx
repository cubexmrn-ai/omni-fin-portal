"use client";

// components/tools/ZakatCalculator.jsx
//
// Zakat Calculator — Household/Novice persona, Product & UX Audit item
// #3. Nisab-based, reusing the SAME live XAU/USD + XAG/USD + FX rates
// the Metals & Commodities Calculator already fetches (see
// lib/zakatCalculator.js's header for the nisab/rate honesty note —
// this is a general reference, not a religious ruling).

import { useMemo, useState } from "react";
import { calculateZakat, NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS } from "@/lib/zakatCalculator";
import { useLiveMarketRates } from "@/hooks/useLiveMarketRates";
import { useBaseCurrency } from "@/lib/baseCurrencyContext";
import { useTrackCalculation } from "@/hooks/useTrackCalculation";
import { CURRENCIES } from "@/lib/currencies";
import { CRYPTO_ASSETS } from "@/lib/crypto";
import { formatNumber as formatNumberSafe } from "@/lib/formatNumber";
import { shareResultSnapshot } from "@/lib/shareSnapshot";

function formatNumber(value, decimals = 2) {
  return formatNumberSafe(value, { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
}

function LiveRateBadge({ status }) {
  const copy = {
    loading: { text: "Fetching live gold & silver rates…", dot: "bg-amber-400" },
    live: { text: "Live rates", dot: "bg-emerald-500" },
    fallback: { text: "Fallback rates", dot: "bg-amber-500" },
    error: { text: "Rates unavailable — using fallback", dot: "bg-rose-500" },
  }[status];
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600">
      <span className={`h-1.5 w-1.5 rounded-full ${copy.dot}`} />
      {copy.text}
    </span>
  );
}

/**
 * @param {{ initialGoldGrams?: number }} [props] — optional pre-filled
 * gold amount in grams, so a pSEO page (e.g.
 * /converters/zakat-on-10-tola-gold) can land the visitor with their
 * searched-for amount already entered, instead of an empty 0. Purely
 * an initial value for useState — still fully editable afterward, and
 * every other field (silver, cash, nisab standard) is untouched by it.
 */
export default function ZakatCalculator({ initialGoldGrams = 0 }) {
  const { metalRates, fiatRates, cryptoRates, status } = useLiveMarketRates();
  const { baseCurrency } = useBaseCurrency();

  const [currencyCode, setCurrencyCode] = useState(baseCurrency);
  const [currencyTouched, setCurrencyTouched] = useState(false);

  const [goldGrams, setGoldGrams] = useState(initialGoldGrams);
  const [silverGrams, setSilverGrams] = useState(0);
  // AUDIT FIX (2026-11-30): dedicated crypto field, valued live —
  // previously the pillar guide walked through pricing crypto for
  // zakat but the calculator itself had no way to enter it at all.
  const [cryptoAsset, setCryptoAsset] = useState("BTC");
  const [cryptoAmount, setCryptoAmount] = useState(0);
  const [cashAndSavings, setCashAndSavings] = useState(0);
  const [otherAssets, setOtherAssets] = useState(0);
  const [liabilities, setLiabilities] = useState(0);
  const [nisabStandard, setNisabStandard] = useState("silver");

  const [shareStatus, setShareStatus] = useState("idle"); // idle | sharing | shared | downloaded

  const effectiveCurrency = currencyTouched ? currencyCode : baseCurrency;
  const usdToLocalFx = effectiveCurrency === "USD" ? 1 : fiatRates[effectiveCurrency] || 1;

  const result = useMemo(
    () =>
      calculateZakat({
        xauUsdRate: metalRates.XAU,
        xagUsdRate: metalRates.XAG,
        usdToLocalFx,
        goldGrams,
        silverGrams,
        cryptoAmount,
        cryptoUsdRate: cryptoRates[cryptoAsset],
        cashAndSavings,
        otherZakatableAssets: otherAssets,
        liabilities,
        nisabStandard,
      }),
    [
      metalRates.XAU,
      metalRates.XAG,
      usdToLocalFx,
      goldGrams,
      silverGrams,
      cryptoAmount,
      cryptoRates,
      cryptoAsset,
      cashAndSavings,
      otherAssets,
      liabilities,
      nisabStandard,
    ]
  );

  // Analytics: one debounced `calculate_zakhat` GA4 event per settled
  // result (see hooks/useTrackCalculation.js) — not on every keystroke.
  useTrackCalculation(
    "calculate_zakhat",
    result ? `${result.meetsNisab ? "due" : "below"}:${nisabStandard}:${goldGrams}:${silverGrams}:${cashAndSavings}` : null,
    {
      tool_name: "zakat_calculator",
      nisab_standard: nisabStandard,
      currency: effectiveCurrency,
      meets_nisab: result ? result.meetsNisab : null,
    }
  );

  // AUDIT FIX (2026-11-30): shareable result snapshot (lib/shareSnapshot.js)
  // — renders a branded PNG card of the zakat result and either opens
  // the native share sheet (mobile) or downloads the PNG (desktop).
  async function handleShare() {
    if (!result) return;
    setShareStatus("sharing");
    const outcome = await shareResultSnapshot({
      filenameBase: "omnifin-zakat-result",
      toolLabel: "Zakat Calculator",
      headline: result.meetsNisab ? `${formatNumber(result.zakatDue)} ${effectiveCurrency}` : "Below Nisab",
      headlineCaption: result.meetsNisab ? "Zakat Due (2.5%)" : "No zakat due this year",
      lines: [
        { label: "Total Zakatable Wealth", value: `${formatNumber(result.totalZakatableWealth)} ${effectiveCurrency}` },
        { label: `Nisab Threshold (${nisabStandard})`, value: `${formatNumber(result.nisabThresholdValue)} ${effectiveCurrency}` },
      ],
      footnote: "Calculated at omnifinportal.com — general reference, not a religious ruling.",
    });
    setShareStatus(outcome === "shared" ? "shared" : outcome === "downloaded" ? "downloaded" : "idle");
    if (outcome !== "unavailable") {
      setTimeout(() => setShareStatus("idle"), 2500);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Zakat Calculator</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Gold, silver, cash &amp; savings — checked against the nisab threshold, live.
          </p>
        </div>
        <LiveRateBadge status={status} />
      </div>

      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Gold Held (grams)</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={goldGrams}
            onChange={(e) => setGoldGrams(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Silver Held (grams)</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={silverGrams}
            onChange={(e) => setSilverGrams(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Crypto Held</span>
          <div className="flex gap-2">
            <select
              value={cryptoAsset}
              onChange={(e) => setCryptoAsset(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            >
              {CRYPTO_ASSETS.slice(0, 10).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={cryptoAmount}
              onChange={(e) => setCryptoAmount(e.target.value)}
              placeholder="Amount"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Cash &amp; Savings</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={cashAndSavings}
            onChange={(e) => setCashAndSavings(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">
            Other Zakatable Assets <span className="text-slate-400">(investments, inventory…)</span>
          </span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={otherAssets}
            onChange={(e) => setOtherAssets(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">
            Short-Term Liabilities <span className="text-slate-400">(debts due)</span>
          </span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={liabilities}
            onChange={(e) => setLiabilities(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Currency</span>
          <select
            value={effectiveCurrency}
            onChange={(e) => {
              setCurrencyTouched(true);
              setCurrencyCode(e.target.value);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Nisab Standard</span>
          <div className="flex gap-2">
            {[
              { id: "silver", label: `Silver (${NISAB_SILVER_GRAMS}g) — lower threshold` },
              { id: "gold", label: `Gold (${NISAB_GOLD_GRAMS}g) — higher threshold` },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setNisabStandard(opt.id)}
                aria-pressed={nisabStandard === opt.id}
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  nisabStandard === opt.id
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </label>
      </div>

      <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
        {result ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Total Zakatable Wealth</span>
              <span className="font-semibold text-slate-900">
                {formatNumber(result.totalZakatableWealth)} {effectiveCurrency}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Nisab Threshold ({nisabStandard})</span>
              <span className="font-semibold text-slate-900">
                {formatNumber(result.nisabThresholdValue)} {effectiveCurrency}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-2.5 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Zakat Due (2.5%)
              </span>
              <span className="text-lg font-extrabold text-brand-700">
                {result.meetsNisab ? `${formatNumber(result.zakatDue)} ${effectiveCurrency}` : "—"}
              </span>
            </div>
            {!result.meetsNisab && (
              <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                Your total zakatable wealth is below the {nisabStandard} nisab threshold — no zakat is
                due this year.
              </p>
            )}

            {/* Commit 2 ("what this means for you" decision takeaway) —
                the below-nisab case already had a plain-English callout
                above; this is the matching one for the "due" case, which
                previously just showed the raw number with no next step. */}
            {result.meetsNisab && (
              <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                <p className="font-semibold">What this means for you</p>
                <p className="mt-1 leading-relaxed">
                  You owe {formatNumber(result.zakatDue)} {effectiveCurrency} — this is due once your
                  zakat year (hawl) is complete, not spread across the year.
                </p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                  <li>Pay it in cash, or the cash-equivalent value of gold/silver/assets you hold.</li>
                  <li>It&apos;s meant for eligible recipients (the Qur&apos;anic zakat categories) — a mosque or a reputable zakat fund can route it for you.</li>
                  <li>Mark today&apos;s date as your hawl anchor so next year&apos;s calculation lines up.</li>
                </ul>
              </div>
            )}
            <button
              type="button"
              onClick={handleShare}
              disabled={shareStatus === "sharing"}
              className="mt-2 w-full rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100 disabled:opacity-60"
            >
              {{
                idle: "Share this result",
                sharing: "Preparing…",
                shared: "Shared ✓",
                downloaded: "Downloaded ✓",
              }[shareStatus]}
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-400">Live gold/silver rates are still loading.</p>
        )}
        <p className="mt-2 text-[11px] text-slate-400">
          A general reference based on commonly-cited nisab weights and the standard 2.5% rate — not a
          religious ruling. If you have questions about your own zakat obligation, consult a qualified
          scholar.
        </p>
      </div>
    </div>
  );
}
