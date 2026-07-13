import type { Metadata } from "next";

import { SellForm } from "@/components/sell-form";
import { getCategories } from "@/lib/api";

export const metadata: Metadata = {
  title: "Sell something",
  robots: { index: false },
};

export default async function SellPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Sell something</h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Post in under a minute. Students near you will see it first.
      </p>
      <SellForm categories={categories} />
    </div>
  );
}
