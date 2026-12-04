"use client";

// components/AdSlot.jsx
//
// Reusable ad container slot for AdSense & Monetization Readiness.
// Every placement on the site (`/tools/*`, `/market-analysis`,
// `/converters/[pair]`) renders through this one component so there's
// a single place that decides how an ad slot behaves, rather than
// each page hand-rolling its own `adsbygoogle` markup.
//
// Two states, chosen by whether NEXT_PUBLIC_ADSENSE_CLIENT_ID and a
// `slot` id are both present:
//   - Not configured (the current state everywhere on this site — see
//     public/ads.txt's own note on the approved publisher ID; what's
//     still missing is a real "data-ad-slot" id per placement, below):
//     renders NOTHING (`return null`). AdSense "Low Value Content"
//     audit fix (Dec 2026): this used to render a quiet, dashed-border
//     "Advertisement" placeholder box so the layout wouldn't shift
//     once ads go live. That's the right engineering instinct, but the
//     wrong trade against a live AdSense policy review — a reviewer
//     browsing the site today would see a visible, labeled "ad here"
//     box on every page that never actually shows an ad, which reads
//     as unfinished/under-construction, not ready for ad serving.
//     Rendering nothing until a slot is truly configured means a
//     reviewer (and every visitor) sees a complete page with no dead
//     ad furniture; the CLS guarantee below no longer applies in this
//     state, which is the deliberate, accepted trade (a real ad
//     turning on later introduces its own layout shift, exactly like
//     any other publisher's first ad does — there's no way to reserve
//     space honestly for a box that visibly isn't there).
//   - Configured: renders the real `<ins class="adsbygoogle">` unit
//     and pushes it to the adsbygoogle queue on mount, with `minHeight`
//     reserved to keep its own later load from shifting the page.

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT_ID } from "@/components/AdSense";

/**
 * @param {{
 *   slot?: string,        // AdSense ad-unit "data-ad-slot" id
 *   format?: string,      // "auto" (default) | "fluid" | etc.
 *   minHeight?: number,   // px — reserved height in BOTH states
 *   label?: string,       // small caption shown in both states
 *   className?: string,
 * }} props
 */
export default function AdSlot({
  slot,
  format = "auto",
  minHeight = 100,
  label = "Advertisement",
  className = "",
}) {
  const insRef = useRef(null);
  const pushedRef = useRef(false);
  const isConfigured = Boolean(ADSENSE_CLIENT_ID && slot);

  useEffect(() => {
    if (!isConfigured || pushedRef.current) return;
    if (typeof window === "undefined") return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Never let an ad-network hiccup (blocked script, network
      // error, ad blocker) surface as a page error — the placeholder
      // look (an empty, already-correctly-sized box) is a perfectly
      // safe fallback visual.
    }
  }, [isConfigured]);

  if (!isConfigured) {
    return null;
  }

  return (
    <div className={className} style={{ minHeight }}>
      <p className="mb-1 text-center text-[10px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block", width: "100%", minHeight }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
