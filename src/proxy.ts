import { NextRequest, NextResponse } from "next/server";

const SESSION = "kd_admin_session";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Pass only pathname to server layouts for safe language toggle redirects.
  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);

  if (pathname === "/admin" || (pathname.startsWith("/admin/") && !pathname.startsWith("/admin/login"))) {
    const token = request.cookies.get(SESSION)?.value;
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      const login = new URL("/admin/login", request.url);
      const next = pathname + search;
      if (next.startsWith("/admin")) login.searchParams.set("next", next);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|brand.svg|robots.txt|sitemap.xml|images/).*)"],
};
