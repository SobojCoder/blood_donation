import type { Metadata } from "next";
import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";

export const metadata: Metadata = {
  title: "Page Not Found | LifeDrop",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <StatusScreen
      icon={FileQuestion}
      eyebrow="Error 404"
      code="404"
      title="Page not found"
      description="The page you are looking for doesn't exist, may have been moved, or the link might be incorrect."
      fullScreen={false}
      className="min-h-[70vh]"
      actions={
        <>
          <BackButton label="Go Back" fallbackHref="/" />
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
