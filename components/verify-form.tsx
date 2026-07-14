"use client";

import { useActionState, useState, useTransition } from "react";

import {
  confirmPhoneCode,
  requestPhoneCode,
  type OtpFormState,
} from "@/lib/actions/auth";
import { SubmitButton } from "@/components/submit-button";

export function VerifyForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<OtpFormState, FormData>(
    confirmPhoneCode,
    { error: null, message: null }
  );
  const [resendNote, setResendNote] = useState<string | null>(null);
  const [resending, startResend] = useTransition();

  return (
    <form action={formAction} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">6-digit code</span>
        <input
          name="code"
          required
          inputMode="numeric"
          pattern="\d{6}"
          maxLength={6}
          autoComplete="one-time-code"
          placeholder="123456"
          className="h-13 w-full rounded-lg border border-line bg-surface px-4 text-center text-xl tracking-[0.5em] focus:border-accent focus:outline-none"
        />
      </label>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}
      {resendNote && (
        <p role="status" className="rounded-lg bg-accent-soft px-4 py-3 text-sm text-accent">
          {resendNote}
        </p>
      )}

      <SubmitButton className="w-full" pendingText="Verifying…">
        Verify number
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        Didn&apos;t get it?{" "}
        <button
          type="button"
          disabled={resending}
          onClick={() =>
            startResend(async () => {
              const result = await requestPhoneCode();
              setResendNote(result.message ?? result.error);
            })
          }
          className="text-accent hover:text-accent-hover disabled:opacity-60"
        >
          {resending ? "Sending…" : "Resend code"}
        </button>
      </p>
    </form>
  );
}
