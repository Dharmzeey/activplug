import "server-only";
import { cookies } from "next/headers";

export const ACCESS_COOKIE = "ap_access";
export const REFRESH_COOKIE = "ap_refresh";

const COOKIE_BASE = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/** Seconds until a JWT expires (negative if already expired). Returns null on garbage. */
export function secondsUntilExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString()
    );
    return payload.exp - Math.floor(Date.now() / 1000);
  } catch {
    return null;
  }
}

export async function setAuthCookies(access: string, refresh: string) {
  const store = await cookies();
  store.set(ACCESS_COOKIE, access, {
    ...COOKIE_BASE,
    maxAge: 60 * 30,
  });
  store.set(REFRESH_COOKIE, refresh, {
    ...COOKIE_BASE,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAuthCookies() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value ?? null;
}

export async function getRefreshToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value ?? null;
}

export async function isLoggedIn(): Promise<boolean> {
  return (await getAccessToken()) !== null || (await getRefreshToken()) !== null;
}
