"use server";

import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { clearAuthCookies, getRefreshToken, setAuthCookies } from "@/lib/auth";

export interface AuthFormState {
  error: string | null;
}

/** Only allow same-site relative paths, so ?next= can't become an open redirect. */
function safeNext(value: FormDataEntryValue | null): string {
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
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) return { error: firstError(data) };
  await setAuthCookies(data.access, data.refresh);
  // A code was just sent to their WhatsApp — verify before continuing on.
  redirect(`/verify?next=${encodeURIComponent(safeNext(formData.get("next")))}`);
}

export interface OtpFormState {
  error: string | null;
  message: string | null;
}

export async function requestPhoneCode(): Promise<OtpFormState> {
  const res = await apiFetch("/auth/verify-phone/request/", { method: "POST" });
  const data = await res.json().catch(() => null);
  const detail = (data as { detail?: string } | null)?.detail ?? null;
  return res.ok
    ? { error: null, message: detail ?? "Code sent." }
    : { error: detail ?? "Could not send the code.", message: null };
}

export async function confirmPhoneCode(
  _prev: OtpFormState,
  formData: FormData
): Promise<OtpFormState> {
  const res = await apiFetch("/auth/verify-phone/confirm/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: formData.get("code") }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      error: (data as { detail?: string } | null)?.detail ?? "Verification failed.",
      message: null,
    };
  }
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
