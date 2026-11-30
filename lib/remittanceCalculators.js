// lib/remittanceCalculators.js
//
// AUDIT FIX (2026-11-30): "live remittance/bank-spread comparison" —
// the Universal Currency Converter only ever showed the mid-market
// rate, which is the one number a sender never actually gets: every
// bank, money-transfer operator (MTO), and local exchange house marks
// it up by a spread (plus sometimes a flat fee) before paying out.
// This is exactly the comparison Google's built-in converter
// structurally cannot offer, since it only shows one mid-market
// number — a real differentiator for the South Asian/Gulf remittance
// corridors (USD/AED/GBP -> PKR/INR etc.) this project targets.
//
// HONESTY NOTE (same bar as lib/taxFeeCalculators.js and
// lib/loanCalculators.js's illustrative tables): real transfer
// spreads vary by provider, corridor, payout method, and promo
// pricing, and change constantly — there's no live "how much does
// Western Union charge for USD->PKR today" API this project has
// access to. Rather than fabricate a precision this doesn't have,
// these are clearly-labeled ILLUSTRATIVE TYPICAL spread ranges drawn
// from commonly-cited industry figures (bank wires marking up
// 3-5% over mid-market; MTOs 1-3%; local/cash exchange houses
// 0.5-1.5%), applied on top of the SAME live mid-market pairRate the
// converter already fetches — not a live quote from any named
// provider, and explicitly disclosed as such in the UI.
export const REMITTANCE_CHANNELS = [
  {
    id: "bank",
    label: "Bank Wire Transfer",
    spreadPercent: 4,
    note: "Typical for a traditional bank-to-bank international wire.",
  },
  {
    id: "mto",
    label: "Money Transfer Operator",
    spreadPercent: 2,
    note: "Typical for apps/services like Western Union, Wise, Remitly, etc.",
  },
  {
    id: "exchange",
    label: "Local Exchange House",
    spreadPercent: 1,
    note: "Typical for a walk-in currency exchange / hawala-style transfer.",
  },
];

/**
 * Compares what a sender would actually receive through a few
 * illustrative remittance channel types against the live mid-market
 * rate the converter already fetches — so the user sees not just
 * "1 USD = X PKR" but "here's roughly what that's worth after a
 * typical spread."
 *
 * @param {{amount:number, midMarketRate:number}} params
 * @returns {{channel:string, label:string, note:string, effectiveRate:number, received:number, costVsMidMarket:number}[]|null}
 */
export function estimateRemittanceComparison({ amount, midMarketRate }) {
  const amt = Number(amount);
  const rate = Number(midMarketRate);
  if (!Number.isFinite(amt) || !Number.isFinite(rate) || amt <= 0 || rate <= 0) return null;

  const midMarketReceived = amt * rate;

  return REMITTANCE_CHANNELS.map((channel) => {
    const effectiveRate = rate * (1 - channel.spreadPercent / 100);
    const received = amt * effectiveRate;
    return {
      channel: channel.id,
      label: channel.label,
      note: channel.note,
      spreadPercent: channel.spreadPercent,
      effectiveRate,
      received,
      costVsMidMarket: midMarketReceived - received,
    };
  });
}
