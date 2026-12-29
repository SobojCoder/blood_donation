"use client";

import { RouteError } from "@/components/ui/route-error";

export default function VolunteerDashboardError({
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
      title="Volunteer dashboard failed to load"
      description="We couldn't load this volunteer page right now. Please try again, or return to your volunteer dashboard."
      homeHref="/dashboard/volunteer"
      homeLabel="Back to Dashboard"
      secondaryHref="/"
      secondaryLabel="Go Home"
    />
  );
}
