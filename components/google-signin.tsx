"use client";

import Script from "next/script";
import { useCallback, useRef, useState } from "react";

import { googleLogin } from "@/lib/actions/auth";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: object) => void;
          renderButton: (parent: HTMLElement, options: object) => void;
        };
      };
    };
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export function GoogleSignIn({ next }: { next?: string }) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  const init = useCallback(() => {
    if (!window.google || !buttonRef.current || !CLIENT_ID) return;
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: async (response: { credential: string }) => {
        const result = await googleLogin(response.credential, next);
        // On success googleLogin redirects; reaching here means it failed.
        if (result?.error) setError(result.error);
      },
    });
    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      shape: "pill",
      width: 320,
      text: "continue_with",
    });
  }, [next]);

  if (!CLIENT_ID) {
    return (
      <p className="rounded-lg border border-dashed border-line px-4 py-3 text-sm text-muted">
        Google sign-in isn&apos;t configured yet. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID
        (frontend) and GOOGLE_CLIENT_ID (API) to enable it.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <Script src="https://accounts.google.com/gsi/client" onReady={init} />
      <div ref={buttonRef} className="flex justify-center" />
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
