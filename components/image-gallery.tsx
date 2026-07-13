"use client";

import Image from "next/image";
import { useState } from "react";

import type { ListingImage } from "@/lib/types";

export function ImageGallery({ images, title }: { images: ListingImage[]; title: string }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-line bg-line/40 text-sm uppercase tracking-widest text-muted">
        No photos
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-line/40">
        <Image
          src={images[active].image}
          alt={`${title} — photo ${active + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-contain"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => setActive(index)}
              aria-label={`Show photo ${index + 1}`}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                index === active ? "border-accent" : "border-line hover:border-muted"
              }`}
            >
              <Image
                src={image.image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
