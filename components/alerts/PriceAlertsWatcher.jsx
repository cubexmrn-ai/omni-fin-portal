"use client";

// components/alerts/PriceAlertsWatcher.jsx
//
// Dec 2026 Commit 2 — global watcher for hooks/usePriceAlerts.js.
// Mounted once in app/layout.jsx (same pattern as StickyBottomTicker
// and PwaInstallBanner: self-contained, renders nothing until there's
// something to show, safe no-op on every page it doesn't apply to).
//
// Polls the SAME /api/rates payload every other live-rate consumer on
// this site reads (lib/fetchRates.js) on a 60s interval while at least
// one active (untriggered) alert exists — deliberately tighter than
// the 5-minute cadence components/tools/* use for display purposes,
// since an alert existing at all is the person opting into "tell me
// as soon as this crosses," not a passive price readout. Polling
// stops entirely (interval cleared) whenever there are zero active
// alerts, so a visitor who has never set one costs nothing extra.
//
// See hooks/usePriceAlerts.js's own header note: this can only ever
// fire while a tab of this site is open — there is no push
// notification service behind it, and the toast below says so.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { fetchRates } from "@/lib/fetchRates";
import { usePriceAlerts } from "@/hooks/usePriceAlerts";

const POLL_INTERVAL_MS = 60 * 1000;

export default function PriceAlertsWatcher() {
  const { hydrated, activeAlerts, checkAlerts, removeAlert } = usePriceAlerts();
  const [toasts, setToasts] = useState([]);
  const seenIdsRef = useRef(new Set());

  const poll = useCallback(async () => {
    try {
      const data = await fetchRates({ noStore: true });
      const newlyTriggered = checkAlerts(data);
      if (newlyTriggered.length === 0) return;

      // Dedupe against both this call's own array (see
      // usePriceAlerts.js's header note on StrictMode double-invoking
      // the persist updater in dev) and anything already toasted this
      // session.
      const fresh = newlyTriggered.filter((a) => !seenIdsRef.current.has(a.id));
      if (fresh.length === 0) return;
      fresh.forEach((a) => seenIdsRef.current.add(a.id));
      setToasts((prev) => [...fresh, ...prev].slice(0, 4));
    } catch {
      // Best-effort — a failed poll just tries again next interval;
      // never surfaces an error toast for a background price check.
    }
  }, [checkAlerts]);

  useEffect(() => {
    if (!hydrated || activeAlerts.length === 0) return;
    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [hydrated, activeAlerts.length, poll]);

  function dismissToast(id) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-16 z-[120] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6"
      aria-live="polite"
    >
      {toasts.map((alert) => (
        <div
          key={alert.id}
          className="pointer-events-auto w-full max-w-sm rounded-xl border border-emerald-200 bg-white p-4 shadow-xl shadow-slate-900/10"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 text-lg" aria-hidden="true">
                🔔
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">Alert triggered</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {alert.label} crossed {alert.direction === "above" ? "above" : "below"}{" "}
                  <span className="font-semibold">{alert.targetRate}</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                dismissToast(alert.id);
                removeAlert(alert.id);
              }}
              aria-label="Dismiss alert"
              className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <Link
              href="/dashboard"
              onClick={() => dismissToast(alert.id)}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              Manage alerts →
            </Link>
            <span className="text-[10px] text-slate-400">Only while this tab is open</span>
          </div>
        </div>
      ))}
    </div>
  );
}
