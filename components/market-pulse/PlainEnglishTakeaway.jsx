// components/market-pulse/PlainEnglishTakeaway.jsx
//
// Dec 2026 Commit 2 — renders lib/marketPulse.js's buildPlainEnglishTakeaway()
// paragraph for non-trader visitors. A server component (no "use
// client" — takes the already-computed `technical`/`volatility`/
// `ratesData` as plain props from its page, the same pattern
// SentimentPulseBar's callers already use), so it costs nothing extra
// to render on either the homepage or /market-analysis.

import { buildPlainEnglishTakeaway } from "@/lib/marketPulse";

export default function PlainEnglishTakeaway({ technical, volatility, ratesData, className = "" }) {
  const takeaway = buildPlainEnglishTakeaway({ technical, volatility, ratesData });
  if (!takeaway) return null;

  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-4 sm:p-5 ${className}`}>
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
        What Moved &amp; Why — In Plain English
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{takeaway}</p>
      <p className="mt-2 text-[11px] text-slate-400">
        A plain-language read of our own live sentiment data — not trading advice, and not a
        prediction of what happens next.
      </p>
    </div>
  );
}
