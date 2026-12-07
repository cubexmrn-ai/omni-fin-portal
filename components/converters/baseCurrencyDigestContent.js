// components/converters/baseCurrencyDigestContent.js
//
// AdSense "Low Value Content" audit fix (Dec 2026, round 2): the
// /converters/<code> base-currency digest pages (15 of them, one per
// lib/pairSlugs.js's FEATURED_BASE_CURRENCIES) previously had the
// thinnest prose on the entire site — a single generic intro sentence
// above a live rate table, with zero FAQ and zero currency-specific
// context. This file gives each of the 15 real, specific, verifiable
// content: the issuing central bank, the actual exchange-rate regime
// (free float / managed float / hard peg, with the real peg rate where
// one exists), what actually moves the rate, and why this specific
// currency is on this site at all (its real-world use case for this
// audience). Every fact here is a well-established, stable
// macro/FX fact — not a number that goes stale week to week (unlike a
// live rate, which the table above this content already supplies) —
// so this doesn't carry the same "goes out of date silently" risk a
// hand-written live rate commentary would.
//
// Deliberately a plain data object, not a function that fabricates
// content for a code not listed here — getBaseCurrencyDigestContent()
// returns null for anything outside this curated set, and
// app/converters/[pair]/page.jsx's BaseCurrencyDigestPage renders a
// short honest fallback in that case (there currently are none, since
// this file covers all 15 FEATURED_BASE_CURRENCIES, but a future
// addition to that list shouldn't silently get fabricated prose).

const BASE_CURRENCY_CONTENT = {
  USD: {
    regime: "Free-floating",
    about:
      "The US Dollar is the world's primary reserve currency and the single most-traded currency on earth, issued by the Federal Reserve. Its value against other currencies isn't fixed or managed day-to-day — it floats freely on global markets, moving mainly with Federal Reserve interest-rate decisions, US inflation and jobs data, and broader global risk sentiment (the Dollar typically strengthens when investors are nervous and seeking safety). On OmniFin Portal, USD is the anchor most other rates are ultimately compared against, and the base currency checked most often by anyone pricing imports, remittances, or subscriptions in dollar terms.",
  },
  EUR: {
    regime: "Free-floating",
    about:
      "The Euro is the shared currency of the Eurozone, issued by the European Central Bank (ECB) on behalf of its member states. Like the Dollar, it floats freely — its value moves with ECB interest-rate policy, growth and inflation data across the Eurozone's largest economies (Germany, France, Italy), and how that compares with the US and UK cycles. Because the Eurozone isn't one unified economy but a currency union of many, EUR/USD and EUR/GBP in particular are also sensitive to political developments in individual member states.",
  },
  GBP: {
    regime: "Free-floating",
    about:
      "The British Pound (Pound Sterling) is issued by the Bank of England and is one of the oldest currencies still in active use. It floats freely, moving with Bank of England rate decisions, UK inflation and growth data, and — as the post-2016 period made clear — UK political and trade developments. GBP pairs on this site are checked heavily by the UK's large South Asian and Gulf-connected diaspora comparing remittance rates home.",
  },
  PKR: {
    regime: "Managed float",
    about:
      "The Pakistani Rupee is issued by the State Bank of Pakistan (SBP) under a managed float: the rate trades on the interbank market day-to-day, but the SBP intervenes — directly, or through guidance to commercial banks — when it judges reserves are under pressure or the move is too disorderly. That's why PKR pairs can sit quiet for weeks and then move noticeably in a short window. The rate is driven mainly by Pakistan's trade and current-account balance, foreign exchange reserve levels, and the timing of IMF program disbursements — PKR is the single most-checked currency on this entire site, overwhelmingly for remittance comparisons.",
  },
  INR: {
    regime: "Managed float",
    about:
      "The Indian Rupee is issued by the Reserve Bank of India (RBI), which runs a managed float — letting the rate move with market forces most of the time, but stepping in to smooth unusually sharp swings in either direction rather than targeting a fixed level. INR's value is driven heavily by India's crude oil import bill (India imports most of its oil, so a weaker Rupee makes that costlier), foreign institutional investment flows into Indian stocks and bonds, and the RBI's own interest-rate policy.",
  },
  AED: {
    regime: "Fixed peg to USD (3.6725)",
    about:
      "The UAE Dirham has been pegged to the US Dollar at a fixed rate of 3.6725 AED per USD since 1997, maintained by the Central Bank of the UAE. Because the peg is fixed, AED itself essentially never moves against the Dollar — when you see an AED exchange rate against a third currency (like PKR or INR) change, that movement is coming entirely from the other currency, not from AED. The UAE hosts one of the largest South Asian expatriate workforces in the Gulf, and AED pairs on this site are checked mainly by workers in Dubai, Abu Dhabi, and Sharjah sending money home.",
  },
  SAR: {
    regime: "Fixed peg to USD (3.75)",
    about:
      "The Saudi Riyal has been pegged to the US Dollar at a fixed rate of 3.75 SAR per USD since 1986, maintained by the Saudi Central Bank (SAMA). As with the Dirham, this peg means SAR's own rate against the Dollar doesn't move — any movement you see in a SAR pair against a third currency is coming from that other currency. Saudi Arabia is home to one of the largest overseas Pakistani and South Asian workforces, concentrated in construction, healthcare, and services, and SAR pairs here exist mainly to serve that remittance corridor.",
  },
  QAR: {
    regime: "Fixed peg to USD (3.64)",
    about:
      "The Qatari Riyal has been pegged to the US Dollar at a fixed rate of 3.64 QAR per USD since 2001, maintained by the Qatar Central Bank. Like the Dirham and Riyal, this is a hard peg — QAR's rate against the Dollar is fixed, so any movement in a QAR pair against a third currency comes entirely from that other side. Qatar's large South Asian migrant workforce, concentrated in construction and services, makes QAR remittance pairs some of the more consistently checked Gulf currency pages on this site.",
  },
  KWD: {
    regime: "Managed peg to an undisclosed currency basket",
    about:
      "The Kuwaiti Dinar is pegged by the Central Bank of Kuwait not to the Dollar alone, but to an undisclosed basket of currencies (widely believed to be Dollar-weighted), which the central bank periodically adjusts within a narrow band. One notable fact: the Kuwaiti Dinar is consistently the highest-valued currency unit in the world — a single KWD typically buys more of almost any other currency than a single unit of that currency's own denomination, which is one reason people searching for KWD rates are often simply curious about the number itself, alongside the much larger population checking it for Gulf-to-South-Asia remittances.",
  },
  BDT: {
    regime: "Managed float (crawling peg)",
    about:
      "The Bangladeshi Taka is issued by Bangladesh Bank, which manages the exchange rate with periodic adjustments rather than letting it float entirely freely or pegging it outright — a style often called a crawling peg. Bangladesh's economy relies heavily on both garment exports and remittances from its large overseas workforce (notably in the Gulf), so Taka demand is driven largely by import costs for raw materials and the inflow of remittance dollars converting back into Taka for families at home.",
  },
  NPR: {
    regime: "Fixed peg to INR (1 INR = 1.6 NPR)",
    about:
      "The Nepalese Rupee has been pegged to the Indian Rupee at a fixed ratio of 1 INR = 1.6 NPR since 1993, maintained by Nepal Rastra Bank, reflecting Nepal's deep trade and economic integration with India. Because of this peg, NPR's value against any third currency (like USD or AED) simply tracks INR's own movement one-for-one at that fixed ratio — there's no independent NPR/USD market dynamic to speak of.",
  },
  CNY: {
    regime: "Managed float with a daily reference rate",
    about:
      "The Chinese Yuan (Renminbi) is managed by the People's Bank of China (PBoC), which sets a daily reference rate (the \"fixing\") each morning and then allows the Yuan to trade within a narrow band around that rate for the rest of the day — a tighter form of management than India's or Pakistan's. The rate moves with China's trade balance, PBoC policy signals, and broader capital-flow controls. On this site, CNY pairs are checked mainly around specific cross-border trade and business payment amounts rather than everyday consumer remittances.",
  },
  CAD: {
    regime: "Free-floating",
    about:
      "The Canadian Dollar is issued by the Bank of Canada and floats freely on global markets. Because Canada is a major exporter of crude oil and other commodities, CAD tends to correlate with oil prices — a stronger oil market often coincides with a stronger Canadian Dollar, and vice versa — on top of the usual drivers of Bank of Canada interest-rate policy and the health of Canada's trade relationship with the US, its largest trading partner.",
  },
  AUD: {
    regime: "Free-floating",
    about:
      "The Australian Dollar is issued by the Reserve Bank of Australia and floats freely. Like the Canadian Dollar, AUD is a commodity-linked currency — Australia is a major exporter of iron ore and coal, much of it to China, so AUD often moves with commodity prices and with the health of China's economy specifically, in addition to the Reserve Bank of Australia's own interest-rate decisions.",
  },
  TRY: {
    regime: "Free-floating",
    about:
      "The Turkish Lira is issued by the Central Bank of the Republic of Turkey and floats freely, but it has stood out over the past decade for unusually high volatility and a persistent long-term depreciation trend, driven by Turkey's comparatively high domestic inflation and periods of unconventional monetary policy. That combination of a free float and high inflation differential is exactly why TRY pairs move far more dramatically, over far shorter periods, than a typical major-currency pair like EUR/USD.",
  },
};

/**
 * @param {string} code - ISO currency code, e.g. "PKR"
 * @returns {{ regime: string, about: string } | null}
 */
export function getBaseCurrencyDigestContent(code) {
  return BASE_CURRENCY_CONTENT[code] || null;
}

/**
 * Three genuinely distinct FAQs per currency, built from the same
 * `about`/`regime` facts above plus whatever this specific page's own
 * live table computed (currencies compared, strongest/weakest mover of
 * the set) — never a fabricated number, only what's already on the
 * page.
 */
export function buildBaseCurrencyDigestFaqs({ code, name, regime, rowCount, topMover }) {
  const faqs = [
    {
      question: `Is the ${name} (${code}) pegged or free-floating?`,
      answer: `${regime}. See the "About the ${code}" section above for what actually drives this currency's rate day to day.`,
    },
    {
      question: `How many currencies can I convert ${code} to on this page?`,
      answer: `This page shows live ${code} rates against ${rowCount} other currencies and commodities OmniFin Portal supports — use the search box in the table above to jump straight to any one of them, or open its own dedicated converter page for a deeper breakdown.`,
    },
  ];

  if (topMover) {
    faqs.push({
      question: `Which currency has moved the most against the ${code} recently?`,
      answer: `Based on this page's own live data, ${topMover.name} (${topMover.code}) currently shows the largest difference from its typical reference rate on this table. This reflects this page's live feed at the moment you're viewing it, not a forecast — check the table above for the current figure whenever you need it.`,
    });
  }

  faqs.push({
    question: `Is this the exact rate I'd get at a bank or exchange house?`,
    answer:
      "This is the live mid-market exchange rate, not a quote from any specific bank, exchange house, or money-transfer service — those typically add their own markup or fee on top. Use this figure as a reference point to compare against what any provider actually offers you.",
  });

  return faqs;
}
