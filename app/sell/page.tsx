import type { Metadata } from "next";
import Link from "next/link";

import { SellForm } from "@/components/sell-form";
import { getCategories, getMe } from "@/lib/api";

export const metadata: Metadata = {
  title: "Sell something",
  robots: { index: false },
};

export default async function SellPage() {
  const [categories, me] = await Promise.all([getCategories(), getMe()]);
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Sell something</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Post in under a minute. Students near you will see it first.
      </p>
      {!me.is_phone_verified && (
        <div className="mb-8 rounded-xl border border-line bg-surface px-4 py-3 text-sm">
          <span className="text-muted">
            Your WhatsApp number isn&apos;t verified yet — buyers trust verified
            sellers.{" "}
          </span>
          <Link
            href="/verify?next=/sell"
            className="font-medium text-accent hover:text-accent-hover"
          >
            Verify now
          </Link>
        </div>
      )}
      <SellForm categories={categories} />
    </div>
  );
}
