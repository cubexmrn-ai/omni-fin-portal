"use client";

// hooks/usePinnedItems.js
//
// Dec 2026 "High-Retention & Re-Visit Drivers" pass (Commit 2) —
// localStorage-backed "Pin to My Homepage" list. Distinct from
// hooks/useDashboardPresets.js (which holds exactly one favorite pair/
// lot size/metal, shown on /dashboard): this hook holds an ordered
// LIST of pinned items — any number of saved currency corridors or
// metals/commodity lookups — surfaced directly on the homepage (see
// components/PinnedItemsSection.jsx), not just the dashboard, per the
// audit's "point of use, not just buried in /dashboard" finding.
//
// Each pin stores a human label, a display value (the converted
// amount/price at the moment it was pinned — frozen, not live, and
// labeled as such in the UI) and a navigable `href` back to the exact
// tool: for a converter pair this is the real pSEO amount-pair slug
// (/converters/<amount>-<from>-to-<to>, via lib/pairSlugs.js), which
// re-parses that exact amount/pair and refetches a LIVE rate on
// arrival — so clicking a pin always lands on current numbers, with
// the frozen value here only as a quick-glance label.
//
// STORAGE SHAPE (v1):
// { version: 1, pins: [{ id, label, value, href, pinnedAt }] }

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "omnifin.pinnedItems.v1";
const MAX_PINS = 8; // homepage real estate is finite — this is quick favorites, not a watchlist app

function emptyState() {
  return { version: 1, pins: [] };
}

function readStored() {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.pins)) return emptyState();
    return { version: 1, pins: parsed.pins };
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
  return `pin_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function usePinnedItems() {
  const [state, setState] = useState(emptyState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(readStored());
    setHydrated(true);
  }, []);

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

  const addPin = useCallback(
    ({ label, value, href }) => {
      if (!label || !href) return null;
      const pin = { id: makeId(), label, value: value || "", href, pinnedAt: new Date().toISOString() };
      persist((prev) => ({ ...prev, pins: [pin, ...prev.pins].slice(0, MAX_PINS) }));
      return pin.id;
    },
    [persist]
  );

  const removePin = useCallback(
    (id) => persist((prev) => ({ ...prev, pins: prev.pins.filter((p) => p.id !== id) })),
    [persist]
  );

  const isPinned = useCallback(
    (label) => state.pins.some((p) => p.label === label),
    [state.pins]
  );

  return {
    hydrated,
    pins: state.pins,
    addPin,
    removePin,
    isPinned,
  };
}
