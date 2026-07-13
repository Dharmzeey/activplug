"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { isLoggedIn } from "@/lib/auth";

export interface ListingFormState {
  error: string | null;
}

function flattenErrors(data: unknown): string {
  if (data && typeof data === "object") {
    const parts: string[] = [];
    for (const [field, value] of Object.entries(data as Record<string, unknown>)) {
      const message = Array.isArray(value) ? value[0] : value;
      if (typeof message === "string") {
        parts.push(field === "detail" ? message : `${field}: ${message}`);
      }
    }
    if (parts.length) return parts.join(" ");
  }
  return "Could not save the listing. Please check the form and try again.";
}

export async function createListing(
  _prev: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const body = new FormData();
  for (const field of ["title", "description", "price", "condition", "category_slug", "location_name"]) {
    const value = formData.get(field);
    if (typeof value === "string" && value) body.set(field, value);
  }
  // Coordinates come from the browser's geolocation if the seller granted it;
  // otherwise the API falls back to their profile/school location.
  const lat = formData.get("latitude");
  const lng = formData.get("longitude");
  if (lat && lng) {
    body.set("latitude", String(lat));
    body.set("longitude", String(lng));
  }
  for (const image of formData.getAll("images")) {
    if (image instanceof File && image.size > 0) body.append("uploaded_images", image);
  }

  const res = await apiFetch("/listings/", { method: "POST", body });
  const data = await res.json().catch(() => null);
  if (!res.ok) return { error: flattenErrors(data) };
  revalidatePath("/listings");
  redirect(`/listings/${data.slug}`);
}

export async function updateListingStatus(slug: string, status: "active" | "sold" | "paused") {
  await apiFetch(`/listings/${slug}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  revalidatePath("/account");
  revalidatePath(`/listings/${slug}`);
}

export async function deleteListing(slug: string) {
  await apiFetch(`/listings/${slug}/`, { method: "DELETE" });
  revalidatePath("/account");
  redirect("/account");
}

export async function toggleFavorite(slug: string, currentPath: string) {
  if (!(await isLoggedIn())) {
    redirect(`/login?next=${encodeURIComponent(currentPath)}`);
  }
  await apiFetch(`/listings/${slug}/favorite/`, { method: "POST" });
  revalidatePath(currentPath);
  revalidatePath("/favorites");
}

export async function updateProfile(
  _prev: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const school = formData.get("school_slug");
  const payload: Record<string, unknown> = {
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    phone: formData.get("phone"),
    school_slug: school || null,
  };
  const lat = formData.get("latitude");
  const lng = formData.get("longitude");
  if (lat && lng) {
    payload.latitude = lat;
    payload.longitude = lng;
  }
  const res = await apiFetch("/auth/me/", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return { error: flattenErrors(await res.json().catch(() => null)) };
  revalidatePath("/account");
  return { error: null };
}
