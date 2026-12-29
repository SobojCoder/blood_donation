"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, ServerCrash } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";

export function RouteError({
  error,
  retry,
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this page. Your data is safe — please try again in a moment.",
  homeHref = "/",
  homeLabel = "Go Home",
  secondaryHref,
  secondaryLabel,
  showBack = false,
  fullScreen = false,
  icon,
}: {
  error: unknown;
  retry: () => void;
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  showBack?: boolean;
  fullScreen?: boolean;
  icon?: typeof ServerCrash;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    }
  }, [error]);

  return (
    <StatusScreen
      icon={icon ?? ServerCrash}
      eyebrow="Unexpected error"
      title={title}
      description={description}
      fullScreen={fullScreen}
      actions={
        <>
          <Link
            href={homeHref}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
          >
            {homeLabel}
          </Link>

          {secondaryHref && secondaryLabel && (
            <Link
              href={secondaryHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
            >
              {secondaryLabel}
            </Link>
          )}

          {showBack && (
            <BackButton label="Go Back" fallbackHref={homeHref} />
          )}

          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
          >
            <RefreshCw size={17} aria-hidden="true" />
            Try again
          </button>
        </>
      }
    />
  );
}
