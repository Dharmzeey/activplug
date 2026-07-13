import type { Metadata } from "next";

import { AuthForm } from "@/components/auth-form";
import { register } from "@/lib/actions/auth";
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
      <h1 className="text-2xl font-semibold tracking-tight">Join Campscrow</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Pick your campus so buyers nearby can find you.
      </p>
      <AuthForm mode="register" action={register} next={next} schools={schools} />
    </div>
  );
}
