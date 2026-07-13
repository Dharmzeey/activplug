import type { Metadata } from "next";
import Link from "next/link";

import { ListingGrid } from "@/components/listing-grid";
import { ProfileForm } from "@/components/profile-form";
import { StoreForm } from "@/components/store-form";
import { getMe, getMyListings, getMyStore, getSchools } from "@/lib/api";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false },
};

export default async function AccountPage() {
  const [me, myListings, schools, myStore] = await Promise.all([
    getMe(),
    getMyListings(),
    getSchools(),
    getMyStore(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Your account</h1>
      <p className="mt-1 text-sm text-muted">{me.email}</p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_2fr]">
        <div className="space-y-12">
          <section>
            <h2 className="mb-5 text-lg font-semibold tracking-tight">Profile</h2>
            <ProfileForm user={me} schools={schools} />
          </section>

          <section>
            <h2 className="mb-5 text-lg font-semibold tracking-tight">Storefront</h2>
            <StoreForm key={myStore?.id ?? "none"} store={myStore} />
          </section>
        </div>

        <section>
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold tracking-tight">
              Your listings ({myListings.count})
            </h2>
            <Link href="/sell" className="text-sm text-accent hover:text-accent-hover">
              Post another
            </Link>
          </div>
          <ListingGrid
            listings={myListings.results}
            emptyMessage="You haven't posted anything yet."
          />
        </section>
      </div>
    </div>
  );
}
