import { NextRequest, NextResponse } from "next/server";

const SESSION = "kd_admin_session";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Expose only the pathname to server layouts (used for safe language redirects).
  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);

  if (pathname === "/admin" || (pathname.startsWith("/admin/") && !pathname.startsWith("/admin/login"))) {
    const token = request.cookies.get(SESSION)?.value;
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      const login = new URL("/admin/login", request.url);
      login.searchParams.set("next", pathname + search);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand.svg|images/).*)"],
};
