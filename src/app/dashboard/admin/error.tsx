"use client";

import { RouteError } from "@/components/ui/route-error";

export default function AdminDashboardError({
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
      title="Admin dashboard failed to load"
      description="We couldn't load this admin page right now. Please try again, or return to your admin dashboard."
      homeHref="/dashboard/admin"
      homeLabel="Back to Dashboard"
      secondaryHref="/"
      secondaryLabel="Go Home"
    />
  );
}
