import Link from "next/link";

import { ListingGrid } from "@/components/listing-grid";
import { LocationPrompt } from "@/components/location-prompt";
import { SearchBar } from "@/components/search-bar";
import { getCategories, getRecommendations } from "@/lib/api";
import { getLocationFromCookie } from "@/lib/location";

export default async function HomePage() {
  const location = await getLocationFromCookie();
  const [categories, recommendations] = await Promise.all([
    getCategories(),
    getRecommendations(location ?? {}),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <section className="py-14 sm:py-20">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Buy and sell with students on your campus.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Textbooks, furniture, electronics and more — from people a short walk
          away.
        </p>
        <div className="mt-8 max-w-2xl">
          <SearchBar size="large" />
        </div>
      </section>

      <section aria-label="Categories" className="pb-10">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/listings?category=${category.slug}`}
              className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-foreground"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="pb-16">
        <LocationPrompt />
        <div className="mb-5 mt-8 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold tracking-tight">
            {location ? "Near you" : "Fresh on ActivPlug"}
          </h2>
          <Link href="/listings" className="text-sm text-accent hover:text-accent-hover">
            See everything
          </Link>
        </div>
        <ListingGrid
          listings={recommendations.results.slice(0, 12)}
          emptyMessage="Nothing here yet — be the first to post something."
        />
      </section>
    </div>
  );
}
