"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { closeStore, saveStore, type StoreFormState } from "@/lib/actions/store";
import { SubmitButton } from "@/components/submit-button";
import type { MyStore } from "@/lib/types";

const input =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none";

export function StoreForm({ store }: { store: MyStore | null }) {
  const [state, formAction] = useActionState<StoreFormState, FormData>(saveStore, {
    error: null,
  });
  const [open, setOpen] = useState(store !== null);

  if (!open) {
    return (
      <div className="rounded-xl border border-dashed border-line p-6">
        <h3 className="font-medium">Selling regularly?</h3>
        <p className="mt-1 text-sm text-muted">
          Open a storefront to give your items a shared page, a name buyers
          remember, and its own link to share. One-off selling stays exactly
          the same — this is optional.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="mt-4 rounded-full border border-foreground px-5 py-2 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
        >
          Open a storefront
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {store && <input type="hidden" name="exists" value="1" />}

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Store name</span>
        <input
          name="name"
          required
          maxLength={120}
          defaultValue={store?.name}
          placeholder="e.g. Dorm Deals by Sam"
          className={input}
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Tagline</span>
        <input
          name="tagline"
          maxLength={160}
          defaultValue={store?.tagline}
          placeholder="One line about what you sell"
          className={input}
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">About the store</span>
        <textarea
          name="description"
          rows={4}
          defaultValue={store?.description}
          placeholder="What you stock, when you restock, how pickup works…"
          className={`${input} h-auto py-3`}
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">WhatsApp number (optional, shown publicly)</span>
        <input
          name="whatsapp"
          maxLength={20}
          defaultValue={store?.whatsapp}
          placeholder="+1 613 555 0100"
          className={input}
        />
      </label>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <label className="space-y-1.5">
          <span className="text-muted">Logo</span>
          <input type="file" name="logo" accept="image/*" className="block w-full text-xs text-muted" />
        </label>
        <label className="space-y-1.5">
          <span className="text-muted">Banner</span>
          <input type="file" name="banner" accept="image/*" className="block w-full text-xs text-muted" />
        </label>
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </p>
      )}
      {state.success && !state.error && (
        <p role="status" className="rounded-lg bg-accent-soft px-4 py-3 text-sm text-accent">
          Storefront saved.
        </p>
      )}

      <div className="flex items-center gap-4">
        <SubmitButton pendingText="Saving…">
          {store ? "Save storefront" : "Create storefront"}
        </SubmitButton>
        {store && (
          <Link href={`/store/${store.slug}`} className="text-sm text-accent hover:text-accent-hover">
            View store
          </Link>
        )}
      </div>

      {store && (
        <button
          formAction={async () => {
            if (confirm("Close your storefront? Your listings stay up as personal listings.")) {
              await closeStore();
              setOpen(false);
            }
          }}
          className="text-sm text-muted underline-offset-2 hover:text-foreground hover:underline"
        >
          Close storefront
        </button>
      )}
    </form>
  );
}
