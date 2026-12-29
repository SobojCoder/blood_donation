import type { Metadata } from "next";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";

export const metadata: Metadata = {
  title: "Under Maintenance | LifeDrop",
  description: "LifeDrop is temporarily unavailable for scheduled maintenance.",
};

export default function MaintenancePage() {
  return (
    <StatusScreen
      icon={Wrench}
      eyebrow="Scheduled maintenance"
      title="We'll be back soon"
      description="LifeDrop is temporarily unavailable while we perform scheduled maintenance. Please check back in a little while — thank you for your patience."
      actions={
        <>
          <BackButton label="Go Back" fallbackHref="/" />
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
          >
            Go Home
          </Link>
        </>
      }
    />
  );
}
