"use client";

import { useActionState } from "react";

import { completeOnboarding, type AuthFormState } from "@/lib/actions/auth";
import { SchoolPicker } from "@/components/school-picker";
import { SubmitButton } from "@/components/submit-button";
import type { School } from "@/lib/types";

export function OnboardingForm({
  schools,
  next,
}: {
  schools: School[];
  next?: string;
}) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(
    completeOnboarding,
    { error: null }
  );

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">WhatsApp number</span>
        <input
          type="tel"
          name="phone"
          required
          autoComplete="tel"
          placeholder="0803 123 4567"
          className="h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none"
        />
        <span className="block text-xs text-muted">
          Buyers reach you here. One account per number.
        </span>
      </label>

      <SchoolPicker schools={schools} name="school_slug" />

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}

      <SubmitButton className="w-full" pendingText="Saving…">
        Finish setup
      </SubmitButton>
    </form>
  );
}
