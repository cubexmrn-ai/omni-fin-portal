import Link from "next/link";
import UtilityDropzone from "@/components/tools/UtilityDropzone";
import { buildMetadata } from "@/lib/pageMetadata";

// app/extras/page.jsx
//
// Dec 2026 de-clutter pass (User-First Product Audit, Remove/Trim #1):
// home for the 9 generic, finance-unrelated browser utilities (word
// counter, JSON formatter, case converter, Base64 encoder, password
// generator, image compressor, markdown editor, document summarizer,
// PDF table extractor) that used to live as a full grid on /tools,
// plus their UtilityDropzone entry point. Every one of those 9 pages
// was already `noIndex: true` and already excluded from
// app/sitemap.js's crawl priority — the site had already decided,
// at the SEO layer, that these don't belong to its finance topical
// authority. What hadn't caught up was the primary nav (Header.jsx's
// dropdown + mobile accordion) and the /tools hub page itself, both of
// which still fully promoted them as part of the finance offering.
// This page finishes that decision: the 9 tools are still live for
// anyone who bookmarked or linked one directly, reachable from the
// site footer and from a single low-emphasis line at the bottom of
// /tools, but no longer part of the primary finance nav or hub.
//
// This page is itself noIndex'd for the same reason as each tool it
// lists, and deliberately left out of app/sitemap.js, matching the
// existing pattern for those 9 routes.
export const revalidate = false;

export const metadata = buildMetadata({
  title: "Extras — General Browser Utilities | OmniFin Portal",
  description:
    "A handful of general-purpose browser utilities we also host — word counter, JSON formatter, case converter, Base64 encoder, password generator, image compressor, PDF table extractor, Markdown editor, and an AI document summarizer. Not finance tools — see Tools or Calculators for those.",
  path: "/extras",
  noIndex: true,
});

function WordCounterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 6h16M4 12h10M4 18h7" />
    </svg>
  );
}
function JsonFormatterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 4c-2 0-3 1-3 3v2c0 1-.5 2-2 2.5 1.5.5 2 1.5 2 2.5v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 .5 2 2 2.5-1.5.5-2 1.5-2 2.5v2c0 2-1 3-3 3" />
    </svg>
  );
}
function CaseConverterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 16 7 6l4 10M4.5 13h5M13 16l3-7 3 7M14.5 14h3" />
    </svg>
  );
}
function Base64Icon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 6 4 12l5 6M15 6l5 6-5 6" />
    </svg>
  );
}
function PasswordIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l2 2M14 9l2 2" />
    </svg>
  );
}
function ImageCompressorIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4.5 17.5 9 13l2.5 2.5L15 12l4.5 5" />
    </svg>
  );
}
function MarkdownEditorIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 19V8.5L12 4l8 4.5V19" />
      <path d="M4 19h16M9 13v4M9 13l2.5 3L14 13M16 11v6" />
    </svg>
  );
}
function DocumentSummarizerIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 3h9l3 3v15H6z" />
      <path d="M9 11h6M9 14h6M9 17h3" />
      <path d="M18 2.5 19 4l1.5 1-1.5 1-1 1.5-1-1.5-1.5-1 1.5-1z" />
    </svg>
  );
}
function PdfTableExtractorIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 3h9l3 3v15H6z" />
      <path d="M8.5 12h7M8.5 15h7M8.5 18h4M12 9v9" />
    </svg>
  );
}

const UTILITY_TOOLS = [
  {
    href: "/tools/word-counter",
    title: "Word & Character Counter",
    description: "Live word, character, sentence, and paragraph counts with a reading-time estimate.",
    Icon: WordCounterIcon,
  },
  {
    href: "/tools/json-formatter",
    title: "JSON Formatter, Validator & Minifier",
    description: "Pretty-print, minify, and validate JSON instantly with clear syntax-error messages.",
    Icon: JsonFormatterIcon,
  },
  {
    href: "/tools/case-converter",
    title: "Case Converter & Slugify Tool",
    description: "UPPERCASE, Title Case, camelCase, snake_case, or a URL-safe slug — in one click.",
    Icon: CaseConverterIcon,
  },
  {
    href: "/tools/base64-encoder",
    title: "Base64 Encoder & Decoder",
    description: "Encode or decode Base64 with full Unicode support for any script or emoji.",
    Icon: Base64Icon,
  },
  {
    href: "/tools/password-generator",
    title: "Secure Password Generator",
    description: "Cryptographically random passwords via the Web Crypto API — adjustable length & sets.",
    Icon: PasswordIcon,
  },
  {
    href: "/tools/image-compressor",
    title: "Image Compressor & Resizer",
    description: "Shrink JPEG, PNG, or WebP images with adjustable quality and max width.",
    Icon: ImageCompressorIcon,
  },
  {
    href: "/tools/markdown-editor",
    title: "Live Markdown Editor",
    description: "Write Markdown with a live preview, then export as .md or standalone .html.",
    Icon: MarkdownEditorIcon,
  },
  {
    href: "/tools/document-summarizer",
    title: "AI Document Summarizer",
    description: "Summarize long text into key points using Gemini AI.",
    Icon: DocumentSummarizerIcon,
  },
  {
    href: "/tools/pdf-table-extractor",
    title: "PDF Table Extractor",
    description: "Pull tabular data out of a PDF and export it as a CSV file, right in your browser.",
    Icon: PdfTableExtractorIcon,
  },
];

export default function ExtrasPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-100 via-white to-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <nav className="text-xs text-slate-400">
            <Link href="/tools" className="hover:text-brand-600">
              Tools
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-slate-500">Extras</span>
          </nav>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Extras — General Browser Utilities
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            A handful of general-purpose browser tools we also host, kept here rather than in the
            main finance navigation — fast, zero-friction utilities for everyday text, data, and
            media tasks, with nothing uploaded to a server. For finance calculators, see{" "}
            <Link href="/tools" className="font-semibold text-brand-600 hover:underline">
              Household Finance Tools
            </Link>{" "}
            or{" "}
            <Link href="/calculators" className="font-semibold text-brand-600 hover:underline">
              Trading Calculators
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <UtilityDropzone />

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {UTILITY_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="block rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-lg"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <tool.Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">{tool.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{tool.description}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-brand-600">
                Open tool →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
