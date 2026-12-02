"use client";

// components/alerts/SetAlertButton.jsx
//
// Dec 2026 Commit 2 — a small, reusable "🔔 Set an alert" control for
// point-of-use placement inside the tools that already compute a live
// pair rate (Universal Currency Converter, Metals & Commodities
// Calculator): the same getPairRate() shape hooks/usePriceAlerts.js
// checks against, so whatever is on screen when someone clicks this
// is exactly what the alert will later compare against — never a
// second, separately-defined "current rate."

import { useState } from "react";
import { usePriceAlerts } from "@/hooks/usePriceAlerts";

/**
 * @param {{
 *   fromClass: "fiat"|"crypto"|"metals", fromCode: string,
 *   toClass: "fiat"|"crypto"|"metals", toCode: string,
 *   label: string,          // e.g. "Gold → PKR" or "USD → PKR"
 *   currentRate: number|null,
 *   className?: string,
 * }} props
 */
export default function SetAlertButton({ fromClass, fromCode, toClass, toCode, label, currentRate, className = "" }) {
  const { addAlert } = usePriceAlerts();
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState("above");
  const [targetRate, setTargetRate] = useState("");
  const [saved, setSaved] = useState(false);

  function handleOpen() {
    setOpen(true);
    setSaved(false);
    if (Number.isFinite(currentRate) && !targetRate) {
      // Prefill with the current rate rounded to a sensible precision
      // so the person is adjusting a real number, not typing from
      // scratch — still fully editable.
      setTargetRate(String(Math.round(currentRate * 100) / 100));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const id = addAlert({ label, fromClass, fromCode, toClass, toCode, direction, targetRate });
    if (id) {
      setSaved(true);
      setTimeout(() => setOpen(false), 1200);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 ${className}`}
      >
        🔔 Set an alert
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm ${className}`}
    >
      {saved ? (
        <p className="text-xs font-semibold text-emerald-600">
          Alert saved — we&apos;ll show a banner here when it crosses, while this tab stays open.
        </p>
      ) : (
        <>
          <p className="text-xs font-semibold text-slate-700">
            Notify me when {label} goes
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {["above", "below"].map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDirection(dir)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    direction === dir ? "bg-brand-600 text-white" : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              required
              value={targetRate}
              onChange={(e) => setTargetRate(e.target.value)}
              placeholder="target value"
              className="w-28 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-medium text-slate-900 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>
          <p className="mt-2 text-[10px] text-slate-400">
            Checked every 60s while any tab of this site is open — no push notifications, nothing
            sent to a server.
          </p>
        </>
      )}
    </form>
  );
}
