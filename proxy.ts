import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000/api/v1";
const ACCESS_COOKIE = "ap_access";
const REFRESH_COOKIE = "ap_refresh";
const PROTECTED = ["/sell", "/account", "/favorites", "/onboarding"];

function secondsUntilExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    return payload.exp - Math.floor(Date.now() / 1000);
  } catch {
    return null;
  }
}

export default async function proxy(request: NextRequest) {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const isProtected = PROTECTED.some((p) =>
    request.nextUrl.pathname.startsWith(p)
  );

  // Access token still healthy (>60s left): nothing to do.
  if (access && (secondsUntilExpiry(access) ?? 0) > 60) {
    return NextResponse.next();
  }

  // Try a silent refresh so server components see a valid token.
  if (refresh) {
    const res = await fetch(`${API_URL}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (res.ok) {
      const data: { access: string; refresh: string } = await res.json();

      // Forward the new access token to this same request's server components.
      const headers = new Headers(request.headers);
      const cookieHeader = request.cookies
        .getAll()
        .filter((c) => c.name !== ACCESS_COOKIE && c.name !== REFRESH_COOKIE)
        .map((c) => `${c.name}=${c.value}`)
        .concat([
          `${ACCESS_COOKIE}=${data.access}`,
          `${REFRESH_COOKIE}=${data.refresh}`,
        ])
        .join("; ");
      headers.set("cookie", cookieHeader);

      const response = NextResponse.next({ request: { headers } });
      const base = {
        httpOnly: true,
        sameSite: "lax" as const,
        secure: process.env.NODE_ENV === "production",
        path: "/",
      };
      response.cookies.set(ACCESS_COOKIE, data.access, { ...base, maxAge: 60 * 30 });
      response.cookies.set(REFRESH_COOKIE, data.refresh, {
        ...base,
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }
    // Refresh token rejected (rotated elsewhere or blacklisted): drop both.
    const response = isProtected
      ? NextResponse.redirect(loginUrl(request))
      : NextResponse.next();
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  if (isProtected && !access) {
    return NextResponse.redirect(loginUrl(request));
  }
  return NextResponse.next();
}

function loginUrl(request: NextRequest): URL {
  const url = new URL("/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname);
  return url;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
