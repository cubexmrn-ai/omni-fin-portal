// middleware.js
//
// ADSENSE AUDIT FIX (Dec 2026): Google AdSense flagged ads.txt as "Not
// found" for ca-pub-6715010917684796 right after the apex->www
// canonical-host redirect shipped in next.config.js (commit b7d3546).
// Root cause: requesting http://omnifinportal.com/ads.txt already
// takes ONE redirect hop at Vercel's own platform edge (its automatic
// HTTP->HTTPS upgrade for a custom domain, which happens before any
// app code runs and can't be changed from this repo) before it even
// reaches this app. The next.config.js redirects() rule then added a
// SECOND hop on top of that (apex https -> www https). The IAB ads.txt
// spec (and Google's own crawler, by its observed behavior) only
// guarantees it will follow ONE redirect to find ads.txt — a second
// hop means the crawler gives up on a 308 response instead of ever
// reading the actual file, which is exactly what "Not found" means
// here despite the file existing and being correct at public/ads.txt.
//
// The fix: move the apex->www redirect here, into Middleware, and
// explicitly EXCLUDE ads.txt/robots.txt/sitemap.xml from it via the
// `config.matcher` below (the same negative-lookahead idiom Next.js's
// own docs use to exclude /api, /_next/static, etc. from a catch-all
// matcher). Those three machine-readable files now hit this
// middleware's matcher, don't match, and fall straight through to
// Next's normal static-file serving on WHATEVER host was requested —
// apex or www — with a plain 200 OK and zero app-level redirects.
// That collapses the chain back down to the single, unavoidable,
// within-spec Vercel HTTPS-upgrade hop. Every other path keeps
// getting the same apex->www 308 it got before, just issued here
// instead of from next.config.js's redirects() (which no longer
// contains this rule — see that file's own AUDIT FIX comment).
import { NextResponse } from "next/server";

const CANONICAL_HOST = "www.omnifinportal.com";
const APEX_HOST = "omnifinportal.com";

export function middleware(request) {
  const { hostname, pathname, search } = request.nextUrl;

  if (hostname === APEX_HOST) {
    const url = request.nextUrl.clone();
    // Force https explicitly (matches the old next.config.js rule's
    // hardcoded "https://www..." destination) rather than trust
    // clone() to carry over whatever protocol this specific request
    // arrived as — keeps this a single hop to the final destination
    // even if Vercel's own http->https upgrade is ever bypassed.
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.pathname = pathname;
    url.search = search;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!ads\\.txt|robots\\.txt|sitemap\\.xml|_next/static|_next/image|favicon\\.ico).*)",
  ],
};
