import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { VerifyForm } from "@/components/verify-form";
import { getMe } from "@/lib/api";

export const metadata: Metadata = {
  title: "Verify your WhatsApp number",
  robots: { index: false },
};

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, me] = await Promise.all([searchParams, getMe()]);
  if (me.is_phone_verified) {
    redirect(next && next.startsWith("/") ? next : "/");
  }
  const masked = me.phone
    ? me.phone.slice(0, 7) + "•••" + me.phone.slice(-3)
    : null;

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Check your WhatsApp</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        {masked
          ? `We sent a 6-digit code to ${masked}. Enter it below to verify your number.`
          : "Add a WhatsApp number to your profile first."}
      </p>
      {masked ? (
        <VerifyForm next={next} />
      ) : (
        <Link href="/account" className="text-sm text-accent hover:text-accent-hover">
          Go to your account
        </Link>
      )}
    </div>
  );
}
