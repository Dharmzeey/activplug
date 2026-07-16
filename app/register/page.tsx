import type { Metadata } from "next";
import Link from "next/link";

import { GoogleSignIn } from "@/components/google-signin";
import { RegisterForm } from "@/components/register-form";
import { getSchools } from "@/lib/api";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, schools] = await Promise.all([searchParams, getSchools()]);
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Join ActivPlug</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Pick your campus so buyers nearby can find you.
      </p>

      <GoogleSignIn next={next} />

      <div className="my-8 flex items-center gap-4 text-xs uppercase tracking-widest text-muted">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <RegisterForm schools={schools} next={next} />

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="text-accent hover:text-accent-hover"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
