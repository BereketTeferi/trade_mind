import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

// Next.js 16: `proxy.ts` replaces the deprecated `middleware.ts` convention.
// See node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md
export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const isProtected =
    nextUrl.pathname.startsWith("/dashboard") ||
    nextUrl.pathname.startsWith("/settings");

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/login?callbackUrl=${encodeURIComponent(nextUrl.pathname)}`, nextUrl),
    );
  }
  return NextResponse.next();
});

export const config = {
  // Only run the guard on the protected routes — never on marketing/api/auth.
  matcher: ["/dashboard/:path*", "/settings/:path*"],
};
