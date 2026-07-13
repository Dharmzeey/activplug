import "server-only";
import { cookies } from "next/headers";

import { ACCESS_COOKIE } from "./auth";
import type {
  Category,
  ListingDetail,
  ListingSummary,
  MyStore,
  Paginated,
  School,
  Store,
  User,
} from "./types";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: unknown
  ) {
    super(`API ${status}`);
  }
}

/**
 * Server-side fetch against the Django API. The access token never leaves
 * the server: it is read from the httpOnly cookie and attached here.
 */
export async function apiFetch(path: string, init: RequestInit = {}) {
  const access = (await cookies()).get(ACCESS_COOKIE)?.value;
  const headers = new Headers(init.headers);
  if (access) headers.set("Authorization", `Bearer ${access}`);
  return fetch(`${API_URL}${path}`, { cache: "no-store", ...init, headers });
}

async function getJson<T>(path: string, revalidate?: number): Promise<T> {
  const access = (await cookies()).get(ACCESS_COOKIE)?.value;
  const res = await fetch(`${API_URL}${path}`, {
    headers: access ? { Authorization: `Bearer ${access}` } : undefined,
    // Personalized responses must never be cached across users.
    ...(revalidate !== undefined && !access
      ? { next: { revalidate } }
      : { cache: "no-store" }),
  });
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null));
  return res.json();
}

export function getCategories() {
  return getJson<Category[]>("/categories/", 3600);
}

export function getSchools() {
  return getJson<School[]>("/auth/schools/", 3600);
}

export interface ListingQuery {
  search?: string;
  category?: string;
  school?: string;
  store?: string;
  condition?: string;
  min_price?: string;
  max_price?: string;
  lat?: string;
  lng?: string;
  radius_km?: string;
  ordering?: string;
  page?: string;
}

export function listingQueryString(query: ListingQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function getListings(query: ListingQuery = {}) {
  return getJson<Paginated<ListingSummary>>(`/listings/${listingQueryString(query)}`);
}

export function getListing(slug: string, query: ListingQuery = {}) {
  return getJson<ListingDetail>(`/listings/${slug}/${listingQueryString(query)}`);
}

export function getRecommendations(query: ListingQuery = {}) {
  return getJson<Paginated<ListingSummary>>(
    `/recommendations/${listingQueryString(query)}`
  );
}

export function getMe() {
  return getJson<User>("/auth/me/");
}

export function getMyListings(query: ListingQuery = {}) {
  return getJson<Paginated<ListingSummary>>(
    `/listings/mine/${listingQueryString(query)}`
  );
}

export function getFavorites() {
  return getJson<Paginated<ListingSummary>>("/favorites/");
}

export function getStore(slug: string) {
  return getJson<Store>(`/stores/${slug}/`);
}

export function getStores() {
  return getJson<Paginated<Store>>("/stores/");
}

/** The signed-in user's storefront, or null if they haven't opened one. */
export async function getMyStore(): Promise<MyStore | null> {
  try {
    return await getJson<MyStore>("/stores/mine/");
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
