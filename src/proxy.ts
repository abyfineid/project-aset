import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/master/:path*",
    "/assets/:path*",
    "/import/:path*",
    "/transactions/:path*",
    "/maintenance/:path*",
    "/stocktakes/:path*",
    "/reports/:path*",
    "/admin/:path*",
  ],
};
