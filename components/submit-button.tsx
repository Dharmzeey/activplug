"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingText = "Saving…",
  className = "",
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`h-11 rounded-full bg-accent px-6 text-sm font-medium text-background transition-colors hover:bg-accent-hover disabled:opacity-60 ${className}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}
