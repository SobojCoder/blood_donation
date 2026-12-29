import Link from "next/link";
import { Compass } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";

export default function DashboardNotFound() {
  return (
    <StatusScreen
      icon={Compass}
      eyebrow="Error 404"
      code="404"
      title="Dashboard page not found"
      description="This dashboard page doesn't exist or may have moved. Use the navigation to find your way back to your workspace."
      fullScreen={false}
      actions={
        <>
          <BackButton label="Go Back" fallbackHref="/dashboard" />
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
          >
            Back to Dashboard
          </Link>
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
