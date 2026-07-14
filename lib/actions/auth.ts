"use server";

import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { clearAuthCookies, getRefreshToken, setAuthCookies } from "@/lib/auth";

export interface AuthFormState {
  error: string | null;
}

/** Only allow same-site relative paths, so ?next= can't become an open redirect. */
function safeNext(value: FormDataEntryValue | null | undefined): string {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/") && !path.startsWith("//") ? path : "/";
}

function firstError(data: unknown): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === "string") return record.detail;
    for (const value of Object.values(record)) {
      if (typeof value === "string") return value;
      if (Array.isArray(value) && typeof value[0] === "string") return value[0];
    }
  }
  return "Something went wrong. Please try again.";
}

/**
 * Exchange a Google ID token for our session cookies. New users (or anyone
 * without a contact number) are routed through onboarding first.
 */
export async function googleLogin(
  credential: string,
  next?: string
): Promise<{ error: string } | void> {
  const res = await apiFetch("/auth/google/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) return { error: firstError(data) };
  await setAuthCookies(data.access, data.refresh);
  const destination = safeNext(next);
  if (!data.user.phone) {
    redirect(`/onboarding?next=${encodeURIComponent(destination)}`);
  }
  redirect(destination);
}

/** Password login for pre-existing accounts (demo/admin); no public signup. */
export async function login(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const res = await apiFetch("/auth/login/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: formData.get("email"),
      password: formData.get("password"),
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      error:
        res.status === 401
          ? "Incorrect email or password."
          : firstError(data),
    };
  }
  await setAuthCookies(data.access, data.refresh);
  redirect(safeNext(formData.get("next")));
}

export async function register(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const school = formData.get("school");
  const res = await apiFetch("/auth/register/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: formData.get("email"),
      password: formData.get("password"),
      first_name: formData.get("first_name"),
      last_name: formData.get("last_name"),
      phone: formData.get("phone"),
      school: school || null,
      // Honeypot: humans never fill this; forwarded for the bot check.
      website: formData.get("website") || "",
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      error:
        res.status === 429
          ? "Too many signups from this connection. Try again later."
          : firstError(data),
    };
  }
  await setAuthCookies(data.access, data.refresh);
  redirect(safeNext(formData.get("next")));
}

export async function completeOnboarding(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const school = formData.get("school_slug");
  const res = await apiFetch("/auth/me/", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      phone: formData.get("phone"),
      school_slug: school || null,
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) return { error: firstError(data) };
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  const refresh = await getRefreshToken();
  if (refresh) {
    // Best effort: blacklist server-side; clear cookies regardless.
    await apiFetch("/auth/logout/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    }).catch(() => {});
  }
  await clearAuthCookies();
  redirect("/");
}
