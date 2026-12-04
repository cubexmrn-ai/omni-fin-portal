import Link from "next/link";
import Header from "@/components/Header";
import SiteStructuredData from "@/components/SiteStructuredData";
import AdSense from "@/components/AdSense";
import { BaseCurrencyProvider } from "@/lib/baseCurrencyContext";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import SiteDisclaimerModal from "@/components/SiteDisclaimerModal";
import StickyBottomTicker from "@/components/StickyBottomTicker";
import PwaInstallBanner from "@/components/PwaInstallBanner";
import PriceAlertsWatcher from "@/components/alerts/PriceAlertsWatcher";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { getSiteUrl } from "@/lib/siteUrl";
import "./globals.css";

const SITE_URL = getSiteUrl();
const SITE_NAME = "OmniFin Portal";
const SITE_DESCRIPTION =
  // AUDIT FIX (Nov 2026 YMYL/trust pass): was "140+" here, which drifted
  // out of sync with lib/currencies.js's actual count (144 — see that
  // file's own header comment) and with the "144+" figure already used
  // consistently on the homepage, /converters' FAQ, and every i18n
  // locale's translated copy. This is the one place it had NOT been
  // updated to match.
  "OmniFin Portal — a universal currency, crypto & metals converter supporting 144+ world currencies and major cryptocurrencies, a metals & commodities calculator (gold, silver, platinum, palladium, copper, crude oil), a worldwide unit converter, live market charts & AI-aggregated finance news, and trading & personal-finance calculators with a global Base Currency synced across every tool.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  // A plain default title, NOT a `{ default, template }` object — every
  // child route in this project already appends its own "| OmniFin
  // Portal" suffix by hand (see app/converters/page.jsx,
  // app/learn/page.jsx, etc.), so a root `template: "%s | OmniFin
  // Portal"` would double that suffix on every single page.
  title: `${SITE_NAME} | Currency, Metals & Commodities, and Unit Converters`,
  description: SITE_DESCRIPTION,
  keywords: [
    "metals and commodities calculator",
    "gold rate calculator",
    "silver rate calculator",
    "crude oil price calculator",
    "currency converter",
    "unit converter",
    "sq ft to marla",
    "km to miles",
    "tola gold price",
    "22k gold price",
    "24k gold price",
    "live gold chart",
    "forex trading calculator",
    "position size calculator",
    "pip value calculator",
    "trading academy free course",
    "OmniFin Portal",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    title: `${SITE_NAME} | Currency, Metals & Commodities, and Unit Converters`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "OmniFin Portal — currency, metals & crypto converter, trading calculators, Academy and market analysis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Currency, Metals & Commodities, and Unit Converters`,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
  // Web app manifest (public/manifest.json) + icons, so the site can be
  // "Added to Home Screen" as a standalone PWA on mobile and desktop —
  // see that file's own header note for the capability's actual scope
  // (an installable shortcut to the live site, not an offline app;
  // there's no service worker/offline cache in this deployment).
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black-translucent",
  },
  // Google's separate site-ownership-verification meta tag for
  // AdSense — distinct from the adsbygoogle.js script tag in
  // components/AdSense.jsx (that one loads ads; this one is purely a
  // <meta> ownership signal AdSense's own onboarding flow checks for).
  // Harmless to have both; some AdSense accounts are only offered one
  // or the other as the "add this to your site" step.
  other: {
    "google-adsense-account": "ca-pub-6715010917684796",
  },
};

// Next.js 14 moved theme-color/color-scheme out of `metadata` into
// their own `viewport` export — keeping it here (rather than inside
// `metadata` above) avoids the build-time deprecation warning.
// themeColor is dark slate (matches the Dashboard/Trading Lab/
// Community Hub's bg-slate-900 accent cards and public/manifest.json's
// theme_color), not the brand blue, per this launch pass's PWA spec.
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

const FOOTER_LINKS = [
  { label: "Guides", href: "/blog" },
  // Dec 2026 AdSense "Low Value Content" audit fix: moved here from
  // components/Header.jsx's primary nav — see that file's comment
  // above OTHER_NAV_LINKS. Route stays live, just de-emphasized.
  { label: "News", href: "/ai-news" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Financial Disclaimer", href: "/disclaimer" },
  { label: "Sitemap", href: "/sitemap.xml" },
  // Dec 2026 de-clutter pass: the one remaining link to the 9 generic
  // browser utilities (now at /extras, out of primary nav) — footer
  // only, last in the list, so it's reachable without competing with
  // the finance-focused links above it. See app/extras/page.jsx.
  { label: "Extras", href: "/extras" },
];

function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              OmniFin Portal
            </p>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              <strong className="font-semibold text-slate-600">Omni-</strong> (Latin{" "}
              <em>omnis</em>, &ldquo;all / universal&rdquo;) +{" "}
              <strong className="font-semibold text-slate-600">Fin</strong> (financial systems,
              global markets, personal wealth) +{" "}
              <strong className="font-semibold text-slate-600">Portal</strong> (a unified gateway
              to browser-based utilities, AI analysis, real-time sentiment, news, price charts,
              trading journals, and calculators) — one universal finance portal, under one roof.
            </p>
          </div>
          <p className="max-w-sm text-xs text-slate-400">
            Rates, calculators, and market analysis are provided for
            educational and informational purposes only and do not
            constitute financial advice. See our{" "}
            <Link href="/disclaimer" className="underline hover:text-slate-500">
              Financial Disclaimer
            </Link>
            .
          </p>
        </div>

        <nav
          className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-6"
          aria-label="Legal"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-medium text-slate-500 hover:text-brand-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-6 border-t border-slate-100 pt-6 text-xs text-slate-400">
          © {new Date().getFullYear()} OmniFin Portal. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* JetBrains Mono — reserved exclusively for live numeric data
            (prices, scores, percentages, timestamps) in the terminal-
            style modules on /market-analysis, /ai-news and the homepage
            hero (see tailwind.config.js's `mono` font family / the
            `--font-mono` variable in globals.css). Everything else on
            the site keeps using Inter (`--font-sans`) — this is a
            single, deliberate typographic device, not a site-wide font
            change. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
        {/* Google AdSense account-verification / auto-ads script —
            deliberately placed here in <head> (not in <body> with
            GoogleAnalytics below), matching Google's own guidance for
            this specific snippet. It's still a safe no-op if
            NEXT_PUBLIC_ADSENSE_CLIENT_ID + the hardcoded fallback were
            both ever removed — see components/AdSense.jsx's header
            comment. */}
        <AdSense />
      </head>
      <body className="flex min-h-screen flex-col bg-slate-50">
        {/* Mounted once, globally, outside every provider below — GA4
            tracking has no dependency on language/currency context and
            should load the same way regardless of what's inside this
            body. See components/GoogleAnalytics.jsx for what it does
            and why (it's a safe no-op if NEXT_PUBLIC_GA_MEASUREMENT_ID
            isn't configured in this environment). */}
        <GoogleAnalytics />
        <LanguageProvider>
          <BaseCurrencyProvider>
            <SiteDisclaimerModal />
            <SiteStructuredData />
            <Header />
            <main id="dashboard" className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <StickyBottomTicker />
            <PwaInstallBanner />
            <PriceAlertsWatcher />
          </BaseCurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
