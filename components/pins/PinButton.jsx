"use client";

// components/pins/PinButton.jsx
//
// Dec 2026 Commit 2 — reusable "📌 Pin to homepage" control for
// point-of-use placement inside the Universal Currency Converter and
// Metals & Commodities Calculator. Stores a frozen label/value snapshot
// plus a navigable href back to the live tool (see
// hooks/usePinnedItems.js's header note on why the href re-fetches a
// live rate on arrival rather than the pin trying to carry a live
// value itself).

import { usePinnedItems } from "@/hooks/usePinnedItems";

/**
 * @param {{ label: string, value: string, href: string, className?: string }} props
 */
export default function PinButton({ label, value, href, className = "" }) {
  const { addPin, removePin, isPinned, pins } = usePinnedItems();
  const pinned = isPinned(label);

  function handleClick() {
    if (pinned) {
      const existing = pins.find((p) => p.label === label);
      if (existing) removePin(existing.id);
    } else {
      addPin({ label, value, href });
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={pinned}
      title={pinned ? "Unpin from homepage" : "Pin to homepage"}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm transition-colors ${
        pinned
          ? "border-brand-300 bg-brand-50 text-brand-700"
          : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
      } ${className}`}
    >
      {pinned ? "📌 Pinned" : "📌 Pin to homepage"}
    </button>
  );
}
