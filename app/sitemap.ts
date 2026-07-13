import type { MetadataRoute } from "next";

import { getCategories, getListings, getStores } from "@/lib/api";

const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, listings, stores] = await Promise.all([
    getCategories(),
    getListings({ ordering: "-created_at" }),
    getStores(),
  ]);

  return [
    { url: SITE_URL, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/listings`, changeFrequency: "hourly", priority: 0.9 },
    ...categories.map((category) => ({
      url: `${SITE_URL}/listings?category=${category.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...stores.results.map((store) => ({
      url: `${SITE_URL}/store/${store.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...listings.results.map((listing) => ({
      url: `${SITE_URL}/listings/${listing.slug}`,
      lastModified: new Date(listing.created_at),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
