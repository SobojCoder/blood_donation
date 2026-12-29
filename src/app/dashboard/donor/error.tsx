"use client";

import { RouteError } from "@/components/ui/route-error";

export default function DonorDashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      retry={retry}
      title="Donor dashboard failed to load"
      description="We couldn't load this donor page right now. Please try again, or return to your donor dashboard."
      homeHref="/dashboard/donor"
      homeLabel="Back to Dashboard"
      secondaryHref="/"
      secondaryLabel="Go Home"
    />
  );
}
