import type { Metadata } from "next";

import { ListingGrid } from "@/components/listing-grid";
import { getFavorites } from "@/lib/api";

export const metadata: Metadata = {
  title: "Saved listings",
  robots: { index: false },
};

export default async function FavoritesPage() {
  const favorites = await getFavorites();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="mb-8 text-2xl font-semibold tracking-tight">Saved listings</h1>
      <ListingGrid
        listings={favorites.results}
        emptyMessage="Nothing saved yet. Tap Save on a listing to keep it here."
      />
    </div>
  );
}
