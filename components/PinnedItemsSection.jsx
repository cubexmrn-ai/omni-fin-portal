"use client";

// components/PinnedItemsSection.jsx
//
// Dec 2026 "High-Retention & Re-Visit Drivers" pass (Commit 2) — the
// homepage half of hooks/usePinnedItems.js: a returning visitor who
// pinned a conversion or a metals lookup from components/pins/
// PinButton.jsx sees it right here, near the top of the homepage, not
// only on /dashboard. Renders nothing at all for a first-time visitor
// (or anyone with zero pins) — this section simply isn't part of the
// page for them, no empty-state placeholder competing for attention.

import Link from "next/link";
import { usePinnedItems } from "@/hooks/usePinnedItems";

export default function PinnedItemsSection() {
  const { hydrated, pins, removePin } = usePinnedItems();

  if (!hydrated || pins.length === 0) return null;

  return (
    <section
      aria-labelledby="pinned-items-heading"
      className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="pinned-items-heading" className="text-sm font-bold text-slate-900">
            📌 Your pinned conversions
          </h2>
          <span className="text-[11px] text-slate-500">Saved on this browser only</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {pins.map((pin) => (
            <div
              key={pin.id}
              className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-3.5 pr-1.5 shadow-sm"
            >
              <Link href={pin.href} className="text-xs font-semibold text-slate-700 hover:text-brand-700">
                {pin.label}
                {pin.value ? <span className="ml-1 font-normal text-slate-400">({pin.value})</span> : null}
              </Link>
              <button
                type="button"
                onClick={() => removePin(pin.id)}
                aria-label={`Unpin ${pin.label}`}
                className="shrink-0 rounded-full p-1 text-slate-300 hover:bg-slate-100 hover:text-slate-500"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
