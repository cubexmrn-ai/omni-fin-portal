"use client";

// components/dashboard/PriceAlertsCard.jsx
//
// Dec 2026 Commit 2 — Dashboard tile for hooks/usePriceAlerts.js. Same
// dark-card convention as PresetsCard.jsx/TradingLabSummaryCard.jsx
// alongside it in DashboardHub.jsx's grid.

export default function PriceAlertsCard({ activeAlerts, triggeredAlerts, removeAlert, clearTriggered, hydrated }) {
  const hasAny = activeAlerts.length > 0 || triggeredAlerts.length > 0;

  return (
    <div className="rounded-2xl border border-blue-500/30 bg-slate-900 p-5 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset]">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Price Alerts</p>
      <h3 className="mt-0.5 text-lg font-extrabold text-white">Rate &amp; Price Alerts</h3>

      {!hydrated ? (
        <p className="mt-3 text-sm text-slate-500">Loading…</p>
      ) : !hasAny ? (
        <p className="mt-3 text-sm text-slate-400">
          No alerts yet. Open the Universal Currency Converter or the Metals &amp; Commodities
          Calculator and tap &ldquo;🔔 Set an alert&rdquo; on any pair.
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {triggeredAlerts.length > 0 && (
            <div className="rounded-lg border border-emerald-700/40 bg-emerald-950/40 p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400">
                  Triggered
                </p>
                <button
                  type="button"
                  onClick={clearTriggered}
                  className="text-[11px] font-medium text-slate-400 hover:text-slate-200"
                >
                  Clear all
                </button>
              </div>
              {triggeredAlerts.map((a) => (
                <div key={a.id} className="mt-1.5 flex items-center justify-between gap-2 text-sm">
                  <span className="text-slate-200">
                    {a.label} {a.direction} {a.targetRate}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAlert(a.id)}
                    aria-label="Remove alert"
                    className="shrink-0 text-slate-500 hover:text-slate-300"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeAlerts.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Watching
              </p>
              {activeAlerts.map((a) => (
                <div
                  key={a.id}
                  className="mt-1.5 flex items-center justify-between gap-2 border-b border-slate-800 py-1.5 text-sm last:border-0"
                >
                  <span className="text-slate-300">
                    {a.label} {a.direction} {a.targetRate}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAlert(a.id)}
                    aria-label="Remove alert"
                    className="shrink-0 text-slate-500 hover:text-slate-300"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        Checked while any tab of this site is open, roughly once a minute — there&apos;s no push
        notification service behind this, so an alert can&apos;t reach you with every tab closed.
      </p>
    </div>
  );
}
