/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: false,
  },

  // Canonical-host redirect (apex -> www) moved OUT of here and into
  // middleware.js (Dec 2026 AdSense audit fix) — see that file's
  // header comment for the full story. In short: this rule used to
  // live here and 308-redirect the bare apex host to www for every
  // path including /ads.txt, which stacked a SECOND redirect hop on
  // top of Vercel's own unavoidable platform-level HTTP->HTTPS
  // upgrade and made Google AdSense's ads.txt crawler (which only
  // guarantees it follows one hop) report ads.txt as "Not found" even
  // though the file was present and correct the whole time.
  // middleware.js now does the exact same apex->www redirect for
  // every other path, but explicitly excludes ads.txt/robots.txt/
  // sitemap.xml via its matcher so those three keep serving with a
  // plain 200 on whichever host was requested, zero extra hops.
  async redirects() {
    return [
      // AUDIT FIX (Nov 2026 YMYL/trust pass — keyword cannibalization):
      // three /blog/[slug] pairs in lib/blogPosts.js each targeted the
      // same search intent on two URLs; each narrower post's content
      // was merged into its broader/newer sibling and the narrower
      // slug removed from BLOG_POSTS (see that file's own AUDIT FIX
      // comment, just above where "zakat-mixed-gold-cash-crypto-2026"
      // used to sit). These three permanent redirects are what
      // preserve every existing inbound link, bookmark, and indexed
      // URL for the retired slugs — without them those URLs would
      // 404 via app/blog/[slug]/page.jsx's notFound() instead of
      // passing their link equity to the surviving pillar post.
      {
        source: "/blog/zakat-mixed-gold-cash-crypto-2026",
        destination: "/blog/zakat-global-assets-nisab-guide",
        permanent: true,
      },
      {
        source: "/blog/home-loan-emi-mortgage-amortization-fixed-vs-floating",
        destination: "/blog/mortgage-auto-loan-amortization-guide",
        permanent: true,
      },
      {
        source: "/blog/gold-jewelry-making-charges-tax-breakdown",
        destination: "/blog/gold-making-charges-karat-purity-guide",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
