"use client";

import { RouteError } from "@/components/ui/route-error";

export default function FundingError({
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
      title="Could not load funding"
      description="We couldn't load the funding page right now. Please try again, or head back to the home page while we recover."
      homeHref="/"
      homeLabel="Go Home"
      showBack
    />
  );
}
