"use client";

// components/SiteDisclaimerModal.jsx
//
// Dec 2026 de-clutter pass (User-First Product Audit, Fix/Polish #4) —
// replaces the two separate, independently-triggered modals this
// project used to mount (TranslationDisclaimerModal.jsx and
// ComplianceDisclaimerModal.jsx, both removed). Both fired on the same
// condition (`language !== "en"`) in addition to their own: the
// Translation notice on any non-English language, the Compliance
// notice on any non-English language OR any Academy lesson page. That
// meant any non-English visitor, on ANY page — not just Academy
// lessons — got hit with two full-screen "acknowledge to continue"
// modals back to back, the second only appearing once the first was
// dismissed (both were `position: fixed inset-0`, stacked by z-index).
// A single component with a single shared ack flag closes that gap:
// whichever notice(s) apply to the current visitor render together, as
// one dialog, dismissed with one click.
//
// Because the compliance condition (non-English OR lesson page)
// already covers the translation condition (non-English) as a subset,
// there are only two real cases: compliance notice alone (English-
// language visitor on a lesson page), or both notices together
// (non-English visitor, anywhere). There's no case where the
// translation notice would show without the compliance notice, so the
// single "I Agree & Continue" button covers both when both are shown.
//
// Persistence: one localStorage flag (a new key, distinct from the two
// old components' flags) — a returning visitor who already dismissed
// one or both of the old modals will see this combined one once more,
// which is correct: it's a genuinely different, merged notice.
//
// Mounted once in app/layout.jsx (inside LanguageProvider), same as
// both components it replaces, so it can watch the current route via
// usePathname() without every page having to render it itself.

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const ACK_STORAGE_KEY = "omnifin:siteDisclaimerAck";

export default function SiteDisclaimerModal() {
  const { language, t } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const needsTranslationNotice = language !== "en";
  const isLessonPage = Boolean(pathname && /^\/learn\/[^/]+\/[^/]+/.test(pathname));
  const needsComplianceNotice = needsTranslationNotice || isLessonPage;
  const shouldShow = needsComplianceNotice; // superset of needsTranslationNotice

  useEffect(() => {
    if (!shouldShow) {
      setOpen(false);
      return;
    }
    try {
      const acknowledged = window.localStorage.getItem(ACK_STORAGE_KEY);
      if (!acknowledged) setOpen(true);
    } catch {
      // Private browsing / blocked storage — fail open (show the
      // notice once this render; worst case it reappears next visit,
      // which is harmless for a plain informational notice).
      setOpen(true);
    }
  }, [shouldShow]);

  function handleAcknowledge() {
    setOpen(false);
    try {
      window.localStorage.setItem(ACK_STORAGE_KEY, "1");
    } catch {
      // Best-effort persistence only.
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-disclaimer-text"
    >
      <div className="max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div id="site-disclaimer-text" className="space-y-4">
          {needsTranslationNotice && (
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-2xl" aria-hidden="true">
                🌐
              </span>
              <p className="text-sm leading-relaxed text-slate-700">
                {t("translationDisclaimerText")}
              </p>
            </div>
          )}
          <div
            className={`flex items-start gap-3 ${
              needsTranslationNotice ? "border-t border-slate-100 pt-4" : ""
            }`}
          >
            <span className="mt-0.5 text-2xl" aria-hidden="true">
              ⚠️
            </span>
            <p className="text-sm leading-relaxed text-slate-700">
              {t("complianceDisclaimerText")}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleAcknowledge}
          className="mt-5 w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          {t("complianceDisclaimerButton")}
        </button>
      </div>
    </div>
  );
}
