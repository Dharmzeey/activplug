"use client";

import { useActionState } from "react";

import { register, type AuthFormState } from "@/lib/actions/auth";
import { SchoolPicker } from "@/components/school-picker";
import { SubmitButton } from "@/components/submit-button";
import type { School } from "@/lib/types";

const input =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none";

export function RegisterForm({
  schools,
  next,
}: {
  schools: School[];
  next?: string;
}) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(register, {
    error: null,
  });

  return (
    <form action={formAction} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}

      {/* Honeypot: visually hidden and skipped by keyboard/screen readers.
          Humans never fill it; bots that do are rejected server-side. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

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

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Email</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@gmail.com"
          className={input}
        />
      </label>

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
          Buyers reach you here. One account per number.
        </span>
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Password</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={input}
        />
      </label>

      <SchoolPicker schools={schools} name="school" />

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}

      <SubmitButton className="w-full" pendingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
