"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ConvertersHero() {
  const { t } = useLanguage();
  return (
    <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t("convertersPageTitle")}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          {t("convertersPageDesc")}
        </p>
        {/* Commit 2 (Add #4 — discoverability promo for the existing,
            now-elevated remittance comparator inside the Universal
            Currency Converter below). Plain hardcoded copy rather than
            a new i18n key, consistent with the audience-framing lines
            added to app/tools/page.jsx / app/calculators/page.jsx in
            Commit 1. */}
        <p className="mt-3 max-w-2xl text-sm font-semibold text-brand-700">
          Sending money abroad? Convert any amount below, then scroll to &ldquo;Sending money?&rdquo;
          to compare what bank wires, money-transfer operators, and local exchange houses would
          actually pay out.
        </p>
      </div>
    </section>
  );
}
