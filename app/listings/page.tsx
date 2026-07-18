import type { Metadata } from "next";

import { ListingGrid } from "@/components/listing-grid";
import { Pagination } from "@/components/pagination";
import { SearchBar } from "@/components/search-bar";
import { getCategories, getListings, getSchools } from "@/lib/api";
import { getLocationFromCookie } from "@/lib/location";
import { CONDITION_LABELS } from "@/lib/types";

interface SearchParams {
  search?: string;
  category?: string;
  school?: string;
  condition?: string;
  min_price?: string;
  max_price?: string;
  radius_km?: string;
  ordering?: string;
  page?: string;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const title = params.search
    ? `${params.search} for sale`
    : params.category
      ? `${params.category.replace(/-/g, " ")} for sale`
      : "Browse listings";
  return {
    title,
    description: `Find ${params.search ?? "second-hand items"} from students near you on ActivPlug, the campus marketplace.`,
    alternates: { canonical: "/listings" },
  };
}

const RADIUS_OPTIONS = [
  { value: "", label: "Any distance" },
  { value: "2", label: "Within 2 km" },
  { value: "5", label: "Within 5 km" },
  { value: "25", label: "Within 25 km" },
];

const ORDERING_OPTIONS = [
  { value: "", label: "Nearest first" },
  { value: "-created_at", label: "Newest" },
  { value: "price", label: "Price: low to high" },
  { value: "-price", label: "Price: high to low" },
];

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const location = await getLocationFromCookie();
  const [categories, schools, listings] = await Promise.all([
    getCategories(),
    getSchools(),
    getListings({ ...location, ...params }),
  ]);

  const select =
    "h-10 rounded-lg border border-line bg-surface px-3 text-sm focus:border-accent focus:outline-none";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <SearchBar defaultValue={params.search} />
      </div>

      <form
        method="get"
        action="/listings"
        className="mt-6 flex flex-wrap items-end gap-3 border-b border-line pb-6"
      >
        {params.search && <input type="hidden" name="search" value={params.search} />}
        <label className="flex flex-col gap-1 text-xs text-muted">
          Category
          <select name="category" defaultValue={params.category ?? ""} className={select}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">
          Institution
          <select name="school" defaultValue={params.school ?? ""} className={select}>
            <option value="">All institutions</option>
            {[...new Set(schools.map((s) => s.state))].sort().map((state) => (
              <optgroup key={state} label={state}>
                {schools
                  .filter((s) => s.state === state)
                  .map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">
          Condition
          <select name="condition" defaultValue={params.condition ?? ""} className={select}>
            <option value="">Any condition</option>
            {Object.entries(CONDITION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted">
          Price
          <span className="flex items-center gap-1.5">
            <input
              type="number"
              name="min_price"
              min="0"
              placeholder="Min"
              defaultValue={params.min_price}
              className={`${select} w-22`}
            />
            <span className="text-muted">–</span>
            <input
              type="number"
              name="max_price"
              min="0"
              placeholder="Max"
              defaultValue={params.max_price}
              className={`${select} w-22`}
            />
          </span>
        </label>
        {location && (
          <label className="flex flex-col gap-1 text-xs text-muted">
            Distance
            <select name="radius_km" defaultValue={params.radius_km ?? ""} className={select}>
              {RADIUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1 text-xs text-muted">
          Sort
          <select name="ordering" defaultValue={params.ordering ?? ""} className={select}>
            {ORDERING_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="h-10 rounded-lg border border-foreground px-5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
        >
          Apply
        </button>
      </form>

      <p className="mt-6 text-sm text-muted" role="status">
        {listings.count} {listings.count === 1 ? "listing" : "listings"}
        {params.search ? ` for “${params.search}”` : ""}
      </p>

      <div className="mt-4">
        <ListingGrid
          listings={listings.results}
          emptyMessage="No listings match these filters. Try widening the distance or clearing a filter."
        />
      </div>

      <div className="mt-10">
        <Pagination
          count={listings.count}
          page={Number(params.page ?? 1)}
          basePath="/listings"
          searchParams={params as Record<string, string | undefined>}
        />
      </div>
    </div>
  );
}
