import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Maintenance switch: while true, every public page of the live site (Vercel
// production) shows /maintenance. Preview deployments (the "dev" branch) and local runs
// are not affected, so work can be checked there.
// The admin, the API (payments, webhooks), and the payment / quote / booking-result
// pages stay reachable. Set to false and redeploy to reopen the site.
const MAINTENANCE = true;

// Private preview during maintenance: opening any page with ?apercu=<key> sets a cookie
// that shows the real site on that device only (?apercu=off removes it).
const PREVIEW_KEY = "67256f459feb";
const PREVIEW_COOKIE = "yalm_apercu";

export function proxy(request: NextRequest) {
  if (!MAINTENANCE || process.env.VERCEL_ENV !== "production") return NextResponse.next();

  const asked = request.nextUrl.searchParams.get("apercu");
  if (asked !== null) {
    const clean = request.nextUrl.clone();
    clean.searchParams.delete("apercu");
    const res = NextResponse.redirect(clean);
    if (asked === PREVIEW_KEY) {
      res.cookies.set(PREVIEW_COOKIE, PREVIEW_KEY, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    } else {
      res.cookies.delete(PREVIEW_COOKIE);
    }
    return res;
  }
  if (request.cookies.get(PREVIEW_COOKIE)?.value === PREVIEW_KEY) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/maintenance";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    // Everything except: Next internals, API, admin, payment/quote/booking pages,
    // the maintenance page itself, and files with an extension (images, logo…).
    "/((?!_next|api|admin|paiement|devis|reservation|maintenance|.*\\..*).*)",
  ],
};
