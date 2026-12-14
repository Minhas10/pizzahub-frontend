import { NextResponse } from "next/server";

// UX-level guard only: redirect visitors without a Better Auth session cookie
// (set by the Express auth server) to Sign In. Real authorization (role,
// ownership, blocked status) is enforced on the Express backend with JWT
// verification + database checks — never trust this cookie check alone.
export function proxy(request) {
  const hasSession = [...request.cookies.getAll()].some(c => c.name.includes("better-auth.session_token"));
  if (!hasSession) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/menu/:path+"],
};
