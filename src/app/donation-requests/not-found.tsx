import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";

export const metadata: Metadata = {
  title: "Donation Request Not Found | LifeDrop",
};

export default function DonationRequestNotFound() {
  return (
    <StatusScreen
      icon={SearchX}
      eyebrow="Error 404"
      code="404"
      title="Donation request not found"
      description="This donation request may have been completed, canceled, or removed by its creator. Browse the active requests to find someone who still needs help."
      fullScreen={false}
      className="min-h-[70vh]"
      actions={
        <>
          <BackButton label="Go Back" fallbackHref="/donation-requests" />
          <Link
            href="/donation-requests"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
          >
            Browse Requests
          </Link>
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
