// components/GenericFaqStructuredData.jsx
//
// A reusable FAQPage JSON-LD block for any page that already renders a
// visible <FAQAccordion items={...}/> — takes the exact same
// `items: [{ question, answer }]` array so the schema and the visible
// copy can never drift apart (same pairing pattern as
// components/converters/ConvertersFAQStructuredData.jsx and
// components/MarketAnalysisStructuredData.jsx, generalized so new
// pages don't need a bespoke one-off file just to add FAQ schema).

export default function GenericFaqStructuredData({ items, pageUrl }) {
  if (!items || items.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(pageUrl ? { "@id": `${pageUrl}#faq` } : {}),
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
