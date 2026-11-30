// components/ConverterStructuredData.jsx
//
// JSON-LD structured data for a converter SEO page
// (app/converters/[pair]/page.jsx) — a FinancialProduct (describing the
// specific pair, with its current rate as an additionalProperty when
// one is available) plus a WebApplication (describing the converter
// tool itself). Rendered as one <script type="application/ld+json">
// using "@graph" so both entities share one @context.
//
// Honesty note (same bar as the rest of this project): if `rate` is
// null (live rate genuinely unavailable right now), the exchangeRate
// property (and the nested exchangeRateSpecification below) is simply
// omitted — never a fabricated or stale-looking number dressed up as
// current. No aggregateRating/review fields are included anywhere
// here either, since this project has no real review data to back one
// — a fabricated rating is a Google structured-data guideline
// violation, not just a style choice.
export default function ConverterStructuredData({
  from,
  fromClass,
  to,
  toClass,
  rate,
  fetchedAt,
  pageUrl,
  siteUrl,
  faqs,
}) {
  const hasRate = Number.isFinite(rate);

  const financialProduct = {
    "@type": "FinancialProduct",
    name: `${from.code} to ${to.code} Converter`,
    description: `Convert ${from.name} (${from.code}) to ${to.name} (${to.code}) using live exchange rates.`,
    category: "Currency Converter",
    url: pageUrl,
    provider: {
      "@type": "Organization",
      name: "OmniFin Portal",
      url: siteUrl,
    },
    additionalProperty: [
      { "@type": "PropertyValue", name: "baseAsset", value: from.code },
      { "@type": "PropertyValue", name: "baseAssetClass", value: fromClass },
      { "@type": "PropertyValue", name: "quoteAsset", value: to.code },
      { "@type": "PropertyValue", name: "quoteAssetClass", value: toClass },
      // Only included when a genuinely live rate was resolved server-side
      // — see the big comment above.
      ...(hasRate
        ? [{ "@type": "PropertyValue", name: "exchangeRate", value: rate }]
        : []),
      ...(fetchedAt
        ? [{ "@type": "PropertyValue", name: "exchangeRateAsOf", value: fetchedAt }]
        : []),
    ],
    // ExchangeRateSpecification is the schema.org type Google's own
    // documentation points to for currency-conversion rich results —
    // this page is the one actually receiving search impressions today
    // (per the Oct 2026 GSC export), so this is the highest-value spot
    // in the whole project for it, matching the same nesting pattern
    // AmountConverterStructuredData.jsx already uses.
    ...(hasRate
      ? {
          exchangeRateSpecification: {
            "@type": "ExchangeRateSpecification",
            currency: to.code,
            currentExchangeRate: {
              "@type": "UnitPriceSpecification",
              price: rate,
              priceCurrency: to.code,
            },
          },
        }
      : {}),
    ...(fetchedAt ? { dateModified: fetchedAt } : {}),
  };

  const webApplication = {
    "@type": "WebApplication",
    name: "OmniFin Portal Currency Converter",
    url: pageUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  // FAQPage — previously missing entirely on this page branch (the
  // amount/zakat pSEO pages already had it) despite this being the
  // highest-impression page type per the Oct 2026 GSC export, and the
  // page type most likely to be scraped for an AI Overview / answer-
  // engine direct answer (Oct 2026 LLMO audit, section 2). Built from
  // the exact same `faqs` array the page renders into its visible
  // <FAQAccordion/> below, same pairing convention as every other
  // structured-data file in this project — the markup can never claim
  // an answer the page itself doesn't show.
  const faqPage =
    faqs && faqs.length > 0
      ? {
          "@type": "FAQPage",
          "@id": `${pageUrl}#faq`,
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;

  // HowTo (Nov 2026 CTR/AEO audit): Google's own SERP answer box
  // intercepts the plain "X to Y" rate lookup (see the CTR-OVERHAUL
  // comment in app/converters/[pair]/page.jsx), but a HowTo result is
  // a different rich-result slot entirely and is one of the few things
  // that box doesn't replicate — worth adding for AI Overview/PAA
  // capture even though it won't move the intercepted blue-link click.
  // Mirrors the visible numbered steps the page itself renders (see
  // the "How to convert" block in app/converters/[pair]/page.jsx) —
  // never claims steps the page doesn't actually show.
  const howTo = {
    "@type": "HowTo",
    "@id": `${pageUrl}#howto`,
    name: `How to convert ${from.code} to ${to.code}`,
    step: [
      {
        "@type": "HowToStep",
        name: `Enter your ${from.code} amount`,
        text: `Type the amount of ${from.name} (${from.code}) you want to convert into the converter above.`,
      },
      {
        "@type": "HowToStep",
        name: "Live rate is applied automatically",
        text: `The converter multiplies your amount by the current live ${from.code}/${to.code} exchange rate — no manual lookup needed.`,
      },
      {
        "@type": "HowToStep",
        name: `Read your ${to.code} result`,
        text: `Your converted ${to.name} (${to.code}) amount appears instantly, free and with no sign-up.`,
      },
    ],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [financialProduct, webApplication, howTo, ...(faqPage ? [faqPage] : [])],
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
