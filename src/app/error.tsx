"use client";

import { RouteError } from "@/components/ui/route-error";

export default function GlobalRouteError({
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
      title="Something went wrong"
      description="We hit an unexpected problem while loading this page. Please try again, or head back to the home page."
      homeHref="/"
      homeLabel="Go Home"
      secondaryHref="/donation-requests"
      secondaryLabel="Donation Requests"
      showBack
    />
  );
}
