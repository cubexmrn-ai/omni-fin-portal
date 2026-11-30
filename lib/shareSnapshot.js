// lib/shareSnapshot.js
//
// AUDIT FIX (2026-11-30): "shareable result snapshot" — the single
// highest-leverage organic-growth feature flagged as entirely missing
// across the Zakat, Gold & Jewellery, and Net Worth calculators. Zero
// new dependencies, zero new API surface: draws a branded result card
// client-side on an off-screen <canvas> (same technique already used
// by components/tools/ImageCompressorTool.jsx), then either hands it
// to the Web Share API (so a phone's native share sheet — WhatsApp,
// Messages, etc. — opens directly with the image attached) or, where
// that isn't available (most desktop browsers), downloads it as a PNG
// the person can paste/attach anywhere themselves.
//
// Browser-only — every export here is a no-op outside the browser.

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;

/**
 * @param {{
 *   toolLabel: string,       // e.g. "Zakat Calculator"
 *   headline: string,        // the one big number, pre-formatted, e.g. "Rs 42,500"
 *   headlineCaption: string, // what the headline is, e.g. "Zakat Due (2.5%)"
 *   lines: {label:string, value:string}[], // supporting rows
 *   footnote?: string,       // small print at the bottom
 * }} params
 * @returns {Promise<Blob|null>} PNG blob, or null outside the browser
 */
function renderCard({ toolLabel, headline, headlineCaption, lines, footnote }) {
  if (typeof document === "undefined") return Promise.resolve(null);

  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");

  // Background
  const gradient = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  gradient.addColorStop(0, "#0f172a");
  gradient.addColorStop(1, "#1e3a5f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Brand row
  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.fillText("OmniFin Portal", 60, 70);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(toolLabel.toUpperCase(), 60, 100);

  // Headline
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 88px system-ui, -apple-system, sans-serif";
  ctx.fillText(headline, 60, 260);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "500 26px system-ui, -apple-system, sans-serif";
  ctx.fillText(headlineCaption, 60, 300);

  // Supporting lines
  let y = 380;
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  lines.slice(0, 4).forEach((line) => {
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(line.label, 60, y);
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "700 24px system-ui, -apple-system, sans-serif";
    const valueWidth = ctx.measureText(line.value).width;
    ctx.fillText(line.value, CARD_WIDTH - 60 - valueWidth, y);
    ctx.font = "500 24px system-ui, -apple-system, sans-serif";
    y += 44;
  });

  // Footer
  ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
  ctx.beginPath();
  ctx.moveTo(60, CARD_HEIGHT - 90);
  ctx.lineTo(CARD_WIDTH - 60, CARD_HEIGHT - 90);
  ctx.stroke();

  ctx.fillStyle = "#64748b";
  ctx.font = "400 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(footnote || "Free calculators at omnifinportal.com — informational only, not advice.", 60, CARD_HEIGHT - 50);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

function triggerPngDownload(blob, filenameBase) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filenameBase}-${new Date().toISOString().slice(0, 10)}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Renders a result card and shares it via the Web Share API (native
 * share sheet, image attached) when available, falling back to a
 * plain PNG download otherwise. Safe to call from any client
 * component's event handler.
 *
 * @param {Parameters<typeof renderCard>[0] & {filenameBase: string, shareText?: string}} params
 * @returns {Promise<"shared"|"downloaded"|"unavailable">}
 */
export async function shareResultSnapshot({ filenameBase, shareText, ...cardParams }) {
  if (typeof window === "undefined") return "unavailable";

  const blob = await renderCard(cardParams);
  if (!blob) return "unavailable";

  const file = new File([blob], `${filenameBase}.png`, { type: "image/png" });

  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: cardParams.toolLabel,
        text: shareText || `My ${cardParams.toolLabel} result — via OmniFin Portal`,
      });
      return "shared";
    } catch {
      // User cancelled the share sheet, or share failed — fall through
      // to a plain download rather than leaving them with nothing.
    }
  }

  triggerPngDownload(blob, filenameBase);
  return "downloaded";
}
