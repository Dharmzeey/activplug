import "server-only";
import { cookies } from "next/headers";

const LOCATION_COOKIE = "cs_loc";

/** Browser-shared coordinates for anonymous proximity ranking, if granted. */
export async function getLocationFromCookie(): Promise<{ lat: string; lng: string } | null> {
  const value = (await cookies()).get(LOCATION_COOKIE)?.value;
  if (!value) return null;
  const [lat, lng] = value.split(",");
  if (!lat || !lng || Number.isNaN(+lat) || Number.isNaN(+lng)) return null;
  return { lat, lng };
}
