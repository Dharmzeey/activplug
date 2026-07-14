import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/auth-form";
import { GoogleSignIn } from "@/components/google-signin";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Welcome to Campscrow</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Sign in to buy, sell and save listings.
      </p>

      <GoogleSignIn next={next} />

      <div className="my-8 flex items-center gap-4 text-xs uppercase tracking-widest text-muted">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <LoginForm next={next} />

      <p className="mt-6 text-center text-sm text-muted">
        New to Campscrow?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="text-accent hover:text-accent-hover"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
