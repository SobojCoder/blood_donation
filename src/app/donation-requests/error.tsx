"use client";

import { RouteError } from "@/components/ui/route-error";

export default function DonationRequestsError({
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
      title="Could not load donation requests"
      description="We couldn't load the latest blood donation requests right now. This may be a temporary network or server issue — please try again."
      homeHref="/"
      homeLabel="Go Home"
      secondaryHref="/dashboard"
      secondaryLabel="Dashboard"
      showBack
    />
  );
}
