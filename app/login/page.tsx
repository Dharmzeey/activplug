import type { Metadata } from "next";

import { AuthForm } from "@/components/auth-form";
import { login } from "@/lib/actions/auth";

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
      <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Sign in to buy, sell and save listings.
      </p>
      <AuthForm mode="login" action={login} next={next} />
    </div>
  );
}
