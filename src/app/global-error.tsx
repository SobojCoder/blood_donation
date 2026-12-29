"use client";

import { RefreshCw, ServerCrash } from "lucide-react";
import "./globals.css";
import { StatusScreen } from "@/components/ui/status-screen";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  if (process.env.NODE_ENV !== "production") {
    console.error(error);
  }

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <StatusScreen
          icon={ServerCrash}
          eyebrow="Application error"
          title="Something went wrong"
          description="LifeDrop ran into an unexpected problem. Your data is safe — please try again. If the issue continues, reload the page."
          actions={
            <>
              {/* Full page reload is intentional when the root layout fails. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
              >
                Go Home
              </a>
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
      </body>
    </html>
  );
}
