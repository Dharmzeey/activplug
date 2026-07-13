"use client";

import { useActionState, useState } from "react";

import { updateProfile, type ListingFormState } from "@/lib/actions/listings";
import { SchoolPicker } from "@/components/school-picker";
import { SubmitButton } from "@/components/submit-button";
import type { School, User } from "@/lib/types";

const input =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none";

export function ProfileForm({ user, schools }: { user: User; schools: School[] }) {
  const [state, formAction] = useActionState<ListingFormState, FormData>(
    updateProfile,
    { error: null }
  );
  const [coords, setCoords] = useState<{ lat: string; lng: string } | null>(null);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);

  const useMyLocation = () => {
    setLocationStatus("Locating…");
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        setCoords({ lat: c.latitude.toFixed(6), lng: c.longitude.toFixed(6) });
        setLocationStatus("Location captured — save to apply.");
      },
      () => setLocationStatus("Couldn't get your location.")
    );
  };

  return (
    <form action={formAction} className="space-y-4">
      {coords && (
        <>
          <input type="hidden" name="latitude" value={coords.lat} />
          <input type="hidden" name="longitude" value={coords.lng} />
        </>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1.5 text-sm">
          <span className="text-muted">First name</span>
          <input name="first_name" defaultValue={user.first_name} className={input} />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="text-muted">Last name</span>
          <input name="last_name" defaultValue={user.last_name} className={input} />
        </label>
      </div>
      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Phone</span>
        <input name="phone" defaultValue={user.phone} autoComplete="tel" className={input} />
      </label>
      <SchoolPicker
        schools={schools}
        name="school_slug"
        defaultValue={user.school?.slug ?? ""}
      />

      <div className="text-sm">
        <button
          type="button"
          onClick={useMyLocation}
          className="text-accent hover:text-accent-hover"
        >
          Update my location from this device
        </button>
        {locationStatus && <p className="mt-1 text-xs text-muted">{locationStatus}</p>}
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}

      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}
