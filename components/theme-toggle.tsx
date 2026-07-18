"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "ap_theme";

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  // Read the actual state after mount (the inline script in layout.tsx has
  // already applied it pre-paint), so server and client markup agree.
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.dataset.theme = "dark";
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      onClick={toggle}
      className="transition-colors hover:text-foreground"
      aria-pressed={dark ?? false}
    >
      {dark === null ? "Theme" : dark ? "Light theme" : "Dark theme"}
    </button>
  );
}
