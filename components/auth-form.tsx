"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { AuthFormState } from "@/lib/actions/auth";
import { SchoolPicker } from "@/components/school-picker";
import { SubmitButton } from "@/components/submit-button";
import type { School } from "@/lib/types";

const input =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none";

export function AuthForm({
  mode,
  action,
  next,
  schools = [],
}: {
  mode: "login" | "register";
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  next?: string;
  schools?: School[];
}) {
  const [state, formAction] = useActionState(action, { error: null });

  return (
    <form action={formAction} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}

      {mode === "register" && (
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted">First name</span>
            <input name="first_name" required autoComplete="given-name" className={input} />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted">Last name</span>
            <input name="last_name" required autoComplete="family-name" className={input} />
          </label>
        </div>
      )}

      {mode === "register" && (
        <label className="block space-y-1.5 text-sm">
          <span className="text-muted">WhatsApp number</span>
          <input
            type="tel"
            name="phone"
            required
            autoComplete="tel"
            placeholder="0803 123 4567"
            className={input}
          />
          <span className="block text-xs text-muted">
            We&apos;ll send a verification code to this number on WhatsApp.
          </span>
        </label>
      )}

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">School email</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@school.edu"
          className={input}
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Password</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className={input}
        />
      </label>

      {mode === "register" && <SchoolPicker schools={schools} name="school" />}

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}

      <SubmitButton className="w-full" pendingText={mode === "login" ? "Signing in…" : "Creating account…"}>
        {mode === "login" ? "Sign in" : "Create account"}
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            New to Campscrow?{" "}
            <Link
              href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
              className="text-accent hover:text-accent-hover"
            >
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
              className="text-accent hover:text-accent-hover"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
