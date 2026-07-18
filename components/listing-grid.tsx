import type { ListingSummary } from "@/lib/types";

import { ListingCard } from "./listing-card";

export function ListingGrid({
  listings,
  emptyMessage = "No listings found.",
}: {
  listings: ListingSummary[];
  emptyMessage?: string;
}) {
  if (listings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line py-16 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
