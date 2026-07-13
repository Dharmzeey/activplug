import Image from "next/image";
import Link from "next/link";

import { formatDistance, formatPrice, timeAgo } from "@/lib/format";
import { CONDITION_LABELS, type ListingSummary } from "@/lib/types";

export function ListingCard({ listing }: { listing: ListingSummary }) {
  const distance = formatDistance(listing.distance_km);
  const place = listing.location_name || listing.school;

  return (
    <Link
      href={`/listings/${listing.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] bg-line/40">
        {listing.cover_image ? (
          <Image
            src={listing.cover_image}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-muted">
            No photo
          </div>
        )}
        {listing.status !== "active" && (
          <span className="absolute left-2 top-2 rounded-full bg-foreground px-2.5 py-1 text-xs font-medium capitalize text-background">
            {listing.status}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-semibold">{formatPrice(listing.price)}</p>
          <p className="text-xs text-muted">{CONDITION_LABELS[listing.condition]}</p>
        </div>
        <p className="line-clamp-2 text-sm leading-snug">{listing.title}</p>
        <p className="mt-auto pt-1 text-xs text-muted">
          {[distance ?? place, timeAgo(listing.created_at)]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
    </Link>
  );
}
