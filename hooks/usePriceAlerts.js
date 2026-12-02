"use client";

// hooks/usePriceAlerts.js
//
// Dec 2026 "High-Retention & Re-Visit Drivers" pass (Commit 2) —
// localStorage-backed price/rate alerts: "notify me when Gold crosses
// $2,700" or "notify me when 1 USD hits 290 PKR." Targets are generic
// asset pairs via the SAME getPairRate({fromClass, fromCode, toClass,
// toCode, ratesPayload}) the Universal Currency Converter and Metals
// Calculator already use (lib/assetConversion.js) — a metals-to-fiat
// pair (Gold -> PKR) and a fiat-to-fiat pair (USD -> PKR) are both just
// "pairs" to that function, so one alert engine covers both tools
// without inventing a second rate-lookup path.
//
// HONESTY NOTE — this project has no backend, no account system, no
// push-notification service, and (per public/manifest.json's own
// header note) no service worker/offline cache. So an alert can only
// ever fire while a tab of this site is open and polling — there is
// no way to notify someone whose browser is closed. components/alerts/
// PriceAlertsWatcher.jsx (mounted once, globally) is what actually
// polls and surfaces a triggered alert as an in-app toast; this hook
// only owns the stored rules and the pure "has this condition been
// met" check, consistent with the Zakat/Academy/Community hooks" shape in
// this project — never a fabricated real-time-push promise.
//
// STORAGE SHAPE (v1):
// {
//   version: 1,
//   alerts: [{
//     id, label,
//     fromClass, fromCode, toClass, toCode,  // same shape as getPairRate()
//     direction: "above" | "below",
//     targetRate,
//     createdAt, triggeredAt: string|null,
//   }]
// }

import { useCallback, useEffect, useState } from "react";
import { getPairRate } from "@/lib/assetConversion";

const STORAGE_KEY = "omnifin.priceAlerts.v1";
const MAX_ALERTS = 12; // generous but bounded — this is a convenience list, not a trading book

function emptyState() {
  return { version: 1, alerts: [] };
}

function readStored() {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.alerts)) return emptyState();
    return { version: 1, alerts: parsed.alerts };
  } catch {
    return emptyState();
  }
}

function writeStored(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Best-effort only, same pattern as every other localStorage hook
    // in this project.
  }
}

function makeId() {
  return `alert_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function usePriceAlerts() {
  const [state, setState] = useState(emptyState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(readStored());
    setHydrated(true);
  }, []);

  // Keep every open tab's copy of the list in sync — a triggered alert
  // dismissed (or a new one added) in one tab should reflect in
  // another without a manual refresh, since the watcher below can be
  // mounted on any page the person happens to be on.
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === STORAGE_KEY) setState(readStored());
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const persist = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeStored(next);
      return next;
    });
  }, []);

  const addAlert = useCallback(
    ({ label, fromClass, fromCode, toClass, toCode, direction, targetRate }) => {
      const rate = Number(targetRate);
      if (!Number.isFinite(rate) || rate <= 0) return null;
      if (direction !== "above" && direction !== "below") return null;

      const alert = {
        id: makeId(),
        label: label || `${fromCode} → ${toCode}`,
        fromClass,
        fromCode,
        toClass,
        toCode,
        direction,
        targetRate: rate,
        createdAt: new Date().toISOString(),
        triggeredAt: null,
      };

      persist((prev) => ({
        ...prev,
        alerts: [alert, ...prev.alerts].slice(0, MAX_ALERTS),
      }));
      return alert.id;
    },
    [persist]
  );

  const removeAlert = useCallback(
    (id) => persist((prev) => ({ ...prev, alerts: prev.alerts.filter((a) => a.id !== id) })),
    [persist]
  );

  const clearTriggered = useCallback(
    () => persist((prev) => ({ ...prev, alerts: prev.alerts.filter((a) => !a.triggeredAt) })),
    [persist]
  );

  /**
   * Checks every untriggered alert against a fresh rates payload.
   * Marks any newly-met condition as triggered (persisted) and returns
   * just the alerts that crossed THIS call, so a caller (the global
   * watcher) can show a toast for exactly the new ones, not re-show
   * ones already acknowledged.
   */
  const checkAlerts = useCallback(
    (ratesPayload) => {
      if (!ratesPayload) return [];
      const newlyTriggered = [];

      persist((prev) => {
        let changed = false;
        const nextAlerts = prev.alerts.map((alert) => {
          if (alert.triggeredAt) return alert;
          const currentRate = getPairRate({
            fromClass: alert.fromClass,
            fromCode: alert.fromCode,
            toClass: alert.toClass,
            toCode: alert.toCode,
            ratesPayload,
          });
          if (!Number.isFinite(currentRate)) return alert;

          const met =
            alert.direction === "above" ? currentRate >= alert.targetRate : currentRate <= alert.targetRate;
          if (!met) return alert;

          changed = true;
          const triggered = { ...alert, triggeredAt: new Date().toISOString(), lastRate: currentRate };
          newlyTriggered.push(triggered);
          return triggered;
        });

        return changed ? { ...prev, alerts: nextAlerts } : prev;
      });

      return newlyTriggered;
    },
    [persist]
  );

  const activeAlerts = state.alerts.filter((a) => !a.triggeredAt);
  const triggeredAlerts = state.alerts.filter((a) => a.triggeredAt);

  return {
    hydrated,
    alerts: state.alerts,
    activeAlerts,
    triggeredAlerts,
    addAlert,
    removeAlert,
    clearTriggered,
    checkAlerts,
  };
}
