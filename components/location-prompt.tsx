"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export const LOCATION_COOKIE = "ap_loc";

/**
 * One-line banner that asks for the browser's location so search results can
 * be ranked by distance. The coordinates go into a plain cookie that server
 * components read and forward to the API — nothing is stored remotely unless
 * the user is signed in and updates their profile.
 */
export function LocationPrompt() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hasLocation = document.cookie.includes(`${LOCATION_COOKIE}=`);
    const dismissed = localStorage.getItem("ap_loc_dismissed") === "1";
    if (!hasLocation && !dismissed && "geolocation" in navigator) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const enable = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const value = `${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`;
        document.cookie = `${LOCATION_COOKIE}=${value}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
        setVisible(false);
        router.refresh();
      },
      () => setVisible(false)
    );
  };

  const dismiss = () => {
    localStorage.setItem("ap_loc_dismissed", "1");
    setVisible(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm">
      <p className="text-muted">
        Share your location to see what&apos;s closest to you first.
      </p>
      <div className="flex gap-4">
        <button onClick={enable} className="font-medium text-accent hover:text-accent-hover">
          Use my location
        </button>
        <button onClick={dismiss} className="text-muted hover:text-foreground">
          Not now
        </button>
      </div>
    </div>
  );
}
