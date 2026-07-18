import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { FavoriteButton } from "@/components/favorite-button";
import { ImageGallery } from "@/components/image-gallery";
import { ApiError, getListing } from "@/lib/api";
import { getLocationFromCookie } from "@/lib/location";
import { formatDistance, formatPrice, timeAgo } from "@/lib/format";
import { CONDITION_LABELS, type ListingDetail } from "@/lib/types";

const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

// cache() dedupes the metadata and page fetches into one API call per request,
// so the view counter only increments once.
const fetchListing = cache(async (slug: string): Promise<ListingDetail> => {
  try {
    const location = await getLocationFromCookie();
    return await getListing(slug, location ?? {});
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await fetchListing(slug);
  const description = `${listing.title} for ${formatPrice(listing.price)} — ${
    CONDITION_LABELS[listing.condition]
  }${listing.school ? `, near ${listing.school}` : ""}. ${listing.description.slice(0, 140)}`;
  return {
    title: listing.title,
    description,
    alternates: { canonical: `/listings/${listing.slug}` },
    openGraph: {
      title: listing.title,
      description,
      type: "website",
      images: listing.images.length ? [{ url: listing.images[0].image }] : undefined,
    },
  };
}

/** Product + Offer structured data for search engines and AI agents. */
function jsonLd(listing: ListingDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    image: listing.images.map((i) => i.image),
    category: listing.category.name,
    itemCondition:
      listing.condition === "new"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      price: listing.price,
      priceCurrency: "NGN",
      availability:
        listing.status === "active"
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
      url: `${SITE_URL}/listings/${listing.slug}`,
      seller: {
        "@type": "Person",
        name: `${listing.seller.first_name} ${listing.seller.last_name}`.trim(),
      },
      ...(listing.school
        ? {
            areaServed: {
              "@type": "Place",
              name: listing.school,
            },
          }
        : {}),
    },
  };
}

/** wa.me deep link with a prefilled message. The listing URL at the end
 * unfurls in WhatsApp into a rich card (OG title, price line, photo). */
function whatsappHref(listing: ListingDetail): string {
  const number = (listing.seller_whatsapp ?? "").replace(/[^\d]/g, "");
  const message =
    `Hi ${listing.seller.first_name}! I'm interested in "${listing.title}" ` +
    `(${formatPrice(listing.price)}) on ActivPlug.\n${SITE_URL}/listings/${listing.slug}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export default async function ListingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await fetchListing(slug);
  const distance = formatDistance(listing.distance_km);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(listing)) }}
      />

      <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/listings" className="hover:text-foreground">
          Browse
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/listings?category=${listing.category.slug}`}
          className="hover:text-foreground"
        >
          {listing.category.name}
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
        <ImageGallery images={listing.images} title={listing.title} />

        <div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {listing.title}
            </h1>
          </div>
          <p className="mt-3 text-3xl font-semibold">{formatPrice(listing.price)}</p>

          <dl className="mt-6 space-y-2 border-y border-line py-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Condition</dt>
              <dd>{CONDITION_LABELS[listing.condition]}</dd>
            </div>
            {listing.status !== "active" && (
              <div className="flex justify-between">
                <dt className="text-muted">Status</dt>
                <dd className="capitalize">{listing.status}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted">Location</dt>
              <dd>
                {[listing.location_name || listing.school, distance]
                  .filter(Boolean)
                  .join(" · ") || "Not specified"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Posted</dt>
              <dd>{timeAgo(listing.created_at)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            {listing.seller_whatsapp && listing.status === "active" && (
              <a
                href={whatsappHref(listing)}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 rounded-full bg-accent px-6 text-sm font-medium leading-[2.75rem] text-background transition-colors hover:bg-accent-hover"
              >
                Chat seller on WhatsApp
              </a>
            )}
            <FavoriteButton
              slug={listing.slug}
              isFavorited={listing.is_favorited}
              currentPath={`/listings/${listing.slug}`}
            />
          </div>

          {listing.store ? (
            <Link
              href={`/store/${listing.store.slug}`}
              className="mt-8 flex items-center gap-4 rounded-xl border border-line bg-surface p-5 text-sm transition-colors hover:border-accent"
            >
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-line/60 text-lg font-semibold text-muted">
                {listing.store.logo ? (
                  <Image
                    src={listing.store.logo}
                    alt={`${listing.store.name} logo`}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  listing.store.name.charAt(0)
                )}
              </span>
              <span>
                <span className="flex items-center gap-2 font-medium">
                  {listing.store.name}
                  {listing.store.is_verified && (
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                      Verified
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-muted">
                  {listing.store.tagline || "Student storefront"} · visit store
                </span>
              </span>
            </Link>
          ) : (
            <div className="mt-8 rounded-xl border border-line bg-surface p-5 text-sm">
              <p className="font-medium">
                {listing.seller.first_name} {listing.seller.last_name}
              </p>
              <p className="mt-1 text-muted">
                {listing.seller.school ?? "Student seller"} · member since{" "}
                {new Date(listing.seller.date_joined).getFullYear()}
              </p>
            </div>
          )}
        </div>
      </div>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-lg font-semibold tracking-tight">Description</h2>
        <p className="mt-3 whitespace-pre-line leading-relaxed text-foreground/90">
          {listing.description}
        </p>
      </section>
    </div>
  );
}
