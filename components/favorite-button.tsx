"use client";

import { useOptimistic, useTransition } from "react";

import { toggleFavorite } from "@/lib/actions/listings";

export function FavoriteButton({
  slug,
  isFavorited,
  currentPath,
}: {
  slug: string;
  isFavorited: boolean;
  currentPath: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(isFavorited);
  const [, startTransition] = useTransition();

  return (
    <button
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          await toggleFavorite(slug, currentPath);
        })
      }
      aria-pressed={optimistic}
      className={`h-11 rounded-full border px-6 text-sm font-medium transition-colors ${
        optimistic
          ? "border-accent bg-accent-soft text-accent"
          : "border-line hover:border-foreground"
      }`}
    >
      {optimistic ? "Saved" : "Save"}
    </button>
  );
}
