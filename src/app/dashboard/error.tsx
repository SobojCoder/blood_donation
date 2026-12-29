"use client";

import { RouteError } from "@/components/ui/route-error";

export default function DashboardError({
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
      title="Could not load your dashboard"
      description="Something went wrong while loading this dashboard page. Please try again — if the problem continues, head back to your dashboard home."
      homeHref="/dashboard"
      homeLabel="Back to Dashboard"
      secondaryHref="/"
      secondaryLabel="Go Home"
    />
  );
}
