// components/blog/BlogPostStructuredData.jsx
//
// Article + FAQPage JSON-LD for one /blog/[slug] post — same "@graph"
// pattern as components/tools/ToolStructuredData.jsx and
// components/converters/ConvertersFAQStructuredData.jsx: one <script
// type="application/ld+json"> sharing a single @context, built from
// the same getSiteUrl() every structured-data file in this project
// uses for absolute URLs.
//
// HONESTY NOTE (same bar as those files): `author` is the named
// editorial-team Organization entity components/SiteStructuredData.jsx
// defines (@id #editorial-team) — AUDIT FIX (Nov 2026 YMYL/trust
// pass): this used to point `author` at the same bare Organization
// entity as `publisher`, which is valid but weak E-E-A-T signaling (no
// distinct "who wrote/reviewed this" entity at all). It is still NOT a
// fabricated individual journalist with invented credentials (this
// project's honesty bar everywhere else) — it's the site's own real,
// named editorial/review process. `publisher` stays the main OmniFin
// Portal Organization entity. `datePublished`/`dateModified` come
// straight from the post's own data in lib/blogPosts.js, never
// invented here.

import { getSiteUrl } from "@/lib/siteUrl";

export default function BlogPostStructuredData({ post }) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/blog/${post.slug}`;
  const organizationRef = { "@id": `${siteUrl}/#organization` };
  const editorialTeamRef = { "@id": `${siteUrl}/#editorial-team` };

  const article = {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: editorialTeamRef,
    publisher: organizationRef,
    image: `${siteUrl}/og-image.png`,
    articleSection: post.category,
  };

  const faqPage =
    post.faqs && post.faqs.length > 0
      ? {
          "@type": "FAQPage",
          "@id": `${url}#faq`,
          mainEntity: post.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": faqPage ? [article, faqPage] : [article],
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
