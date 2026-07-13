"use server";

import { revalidatePath } from "next/cache";

import { apiFetch } from "@/lib/api";

export interface StoreFormState {
  error: string | null;
  success?: boolean;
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
  return "Could not save your storefront. Please try again.";
}

function storeBody(formData: FormData): FormData {
  const body = new FormData();
  for (const field of ["name", "tagline", "description", "whatsapp"]) {
    const value = formData.get(field);
    if (typeof value === "string") body.set(field, value);
  }
  for (const field of ["logo", "banner"]) {
    const file = formData.get(field);
    if (file instanceof File && file.size > 0) body.set(field, file);
  }
  return body;
}

export async function saveStore(
  _prev: StoreFormState,
  formData: FormData
): Promise<StoreFormState> {
  const exists = formData.get("exists") === "1";
  const res = await apiFetch(exists ? "/stores/mine/" : "/stores/create/", {
    method: exists ? "PATCH" : "POST",
    body: storeBody(formData),
  });
  if (!res.ok) return { error: flattenErrors(await res.json().catch(() => null)) };
  const data = await res.json();
  revalidatePath("/account");
  revalidatePath(`/store/${data.slug}`);
  return { error: null, success: true };
}

export async function closeStore() {
  await apiFetch("/stores/mine/", { method: "DELETE" });
  revalidatePath("/account");
}
