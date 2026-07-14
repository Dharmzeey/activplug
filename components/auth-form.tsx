"use client";

import { useActionState } from "react";

import { login, type AuthFormState } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/submit-button";

const input =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none";

/** Password login for pre-existing accounts; new users go through Google. */
export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(login, {
    error: null,
  });

  return (
    <form action={formAction} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Email</span>
        <input type="email" name="email" required autoComplete="email" className={input} />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Password</span>
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className={input}
        />
      </label>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}

      <SubmitButton className="w-full" pendingText="Signing in…">
        Sign in with email
      </SubmitButton>
    </form>
  );
}
