"use client";

import { useActionState, useEffect, useState } from "react";

import { createListing, type ListingFormState } from "@/lib/actions/listings";
import { SubmitButton } from "@/components/submit-button";
import { CONDITION_LABELS, type Category } from "@/lib/types";

const input =
  "w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none";

export function SellForm({ categories }: { categories: Category[] }) {
  const [state, formAction] = useActionState<ListingFormState, FormData>(
    createListing,
    { error: null }
  );
  const [coords, setCoords] = useState<{ lat: string; lng: string } | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  // Capture the device location silently if permission was already granted;
  // otherwise the listing falls back to the seller's campus location.
  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) =>
        setCoords({ lat: c.latitude.toFixed(6), lng: c.longitude.toFixed(6) }),
      () => {},
      { timeout: 5000 }
    );
  }, []);

  const onImagesChange = (files: FileList | null) => {
    previews.forEach(URL.revokeObjectURL);
    setPreviews(files ? Array.from(files).slice(0, 6).map((f) => URL.createObjectURL(f)) : []);
  };

  return (
    <form action={formAction} className="space-y-5">
      {coords && (
        <>
          <input type="hidden" name="latitude" value={coords.lat} />
          <input type="hidden" name="longitude" value={coords.lng} />
        </>
      )}

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Title</span>
        <input
          name="title"
          required
          maxLength={200}
          placeholder="e.g. IKEA desk, barely used"
          className={`${input} h-11`}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1.5 text-sm">
          <span className="text-muted">Price (₦)</span>
          <input
            type="number"
            name="price"
            required
            min="0.01"
            step="0.01"
            placeholder="0.00"
            className={`${input} h-11`}
          />
        </label>
        <label className="block space-y-1.5 text-sm">
          <span className="text-muted">Category</span>
          <select name="category_slug" required defaultValue="" className={`${input} h-11`}>
            <option value="" disabled>
              Choose
            </option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5 text-sm">
          <span className="text-muted">Condition</span>
          <select name="condition" defaultValue="good" className={`${input} h-11`}>
            {Object.entries(CONDITION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Description</span>
        <textarea
          name="description"
          required
          rows={5}
          placeholder="Condition details, pickup spot, why you're selling…"
          className={`${input} py-3`}
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Meeting spot (optional)</span>
        <input
          name="location_name"
          maxLength={200}
          placeholder="e.g. Library entrance, Residence Commons"
          className={`${input} h-11`}
        />
      </label>

      <div className="space-y-1.5 text-sm">
        <span className="text-muted">Photos (up to 6)</span>
        <input
          type="file"
          name="images"
          accept="image/*"
          multiple
          onChange={(e) => onImagesChange(e.target.files)}
          className="block w-full text-sm text-muted file:mr-4 file:h-10 file:cursor-pointer file:rounded-full file:border file:border-line file:bg-surface file:px-5 file:text-sm file:font-medium file:text-foreground"
        />
        {previews.length > 0 && (
          <div className="flex gap-2 pt-2">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt=""
                className="h-16 w-20 rounded-lg border border-line object-cover"
              />
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-muted">
        {coords
          ? "Your listing will be placed at your current location."
          : "Your listing will use your campus location. Allow location access for more precise placement."}
      </p>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}

      <SubmitButton pendingText="Publishing…">Publish listing</SubmitButton>
    </form>
  );
}
