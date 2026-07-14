import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/onboarding-form";
import { getMe, getSchools } from "@/lib/api";

export const metadata: Metadata = {
  title: "Finish setting up",
  robots: { index: false },
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, me, schools] = await Promise.all([
    searchParams,
    getMe(),
    getSchools(),
  ]);
  if (me.phone) {
    redirect(next && next.startsWith("/") ? next : "/");
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">
        Hi {me.first_name || "there"} — one last step
      </h1>
      <p className="mt-2 mb-8 text-sm text-muted">
        Add your WhatsApp number so buyers can reach you, and pick your campus
        so we can show you what&apos;s nearby.
      </p>
      <OnboardingForm schools={schools} next={next} />
    </div>
  );
}
