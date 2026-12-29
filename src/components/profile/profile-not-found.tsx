import Link from "next/link";
import { UserX } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";
import type { DashboardRole } from "@/lib/dashboard";

export function ProfileNotFound({ role }: { role: DashboardRole }) {
  const dashboardHref = `/dashboard/${role}`;

  return (
    <StatusScreen
      icon={UserX}
      eyebrow="Error 404"
      code="404"
      title="Profile not found"
      description="We couldn't find a profile for this account. It may have been removed or the link may be incorrect."
      fullScreen={false}
      actions={
        <>
          <BackButton label="Go Back" fallbackHref={dashboardHref} />
          <Link
            href={dashboardHref}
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
