import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { ListingGrid } from "@/components/listing-grid";
import { Pagination } from "@/components/pagination";
import { ApiError, getListings, getStore } from "@/lib/api";
import { getLocationFromCookie } from "@/lib/location";
import type { Store } from "@/lib/types";

const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

const fetchStore = cache(async (slug: string): Promise<Store> => {
  try {
    return await getStore(slug);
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
  const store = await fetchStore(slug);
  const description =
    store.tagline ||
    `${store.name} on ActivPlug — ${store.active_listings} items for sale${
      store.school ? ` near ${store.school}` : ""
    }.`;
  return {
    title: store.name,
    description,
    alternates: { canonical: `/store/${store.slug}` },
    openGraph: {
      title: store.name,
      description,
      type: "website",
      images: store.logo ? [{ url: store.logo }] : undefined,
    },
  };
}

/** OnlineStore structured data so vendor pages rank on their own. */
function jsonLd(store: Store) {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: store.name,
    description: store.description || store.tagline,
    url: `${SITE_URL}/store/${store.slug}`,
    ...(store.logo ? { logo: store.logo } : {}),
    ...(store.school
      ? { areaServed: { "@type": "Place", name: store.school } }
      : {}),
  };
}

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ slug }, { page }] = await Promise.all([params, searchParams]);
  const store = await fetchStore(slug);
  const location = await getLocationFromCookie();
  const listings = await getListings({ store: slug, page, ...(location ?? {}) });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(store)) }}
      />

      <div className="relative h-40 w-full bg-line/50 sm:h-56">
        {store.banner && (
          <Image
            src={store.banner}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex gap-4">
          {/* Only the logo overlaps the banner; the name stays below it so it
              never blends into the banner image. */}
          <div className="relative -mt-10 h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-4 border-background bg-surface sm:-mt-12 sm:h-24 sm:w-24">
            {store.logo ? (
              <Image src={store.logo} alt={`${store.name} logo`} fill sizes="96px" className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-2xl font-semibold text-muted">
                {store.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="pt-3">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {store.name}
              {store.is_verified && (
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                  Verified
                </span>
              )}
            </h1>
            {store.tagline && <p className="mt-1 text-muted">{store.tagline}</p>}
          </div>
        </div>

        <p className="mt-4 text-sm text-muted">
          {[
            `${store.active_listings} ${store.active_listings === 1 ? "item" : "items"}`,
            store.school,
            `Opened ${new Date(store.created_at).getFullYear()}`,
          ]
            .filter(Boolean)
            .join(" · ")}
          {store.whatsapp && (
            <>
              {" · "}
              <a
                href={`https://wa.me/${store.whatsapp.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent-hover"
              >
                Chat on WhatsApp
              </a>
            </>
          )}
        </p>

        {store.description && (
          <p className="mt-4 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-foreground/90">
            {store.description}
          </p>
        )}

        <section className="mt-10 pb-16">
          <h2 className="mb-5 text-lg font-semibold tracking-tight">In this store</h2>
          <ListingGrid
            listings={listings.results}
            emptyMessage="This store has nothing listed right now — check back soon."
          />
          <div className="mt-10">
            <Pagination
              count={listings.count}
              page={Number(page ?? 1)}
              basePath={`/store/${store.slug}`}
              searchParams={{ page }}
            />
          </div>
          <p className="mt-10 text-sm text-muted">
            Every ActivPlug store belongs to a student seller.{" "}
            <Link href="/listings" className="text-accent hover:text-accent-hover">
              Browse everything
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
