import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Maintenance switch: while true, every public page of the live site (Vercel
// production) shows /maintenance. Preview deployments (the "dev" branch) and local runs
// are not affected, so work can be checked there.
// The admin, the API (payments, webhooks), and the payment / quote / booking-result
// pages stay reachable. Set to false and redeploy to reopen the site.
const MAINTENANCE = true;

export function proxy(request: NextRequest) {
  if (!MAINTENANCE || process.env.VERCEL_ENV !== "production") return NextResponse.next();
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
