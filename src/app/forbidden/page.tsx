import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";

export const metadata: Metadata = {
  title: "Access Denied | LifeDrop",
  description: "You do not have permission to access this page.",
};

export default function ForbiddenPage() {
  return (
    <StatusScreen
      icon={ShieldAlert}
      eyebrow="Error 403"
      code="403"
      title="Access denied"
      description="You don't have permission to view this page. If you believe this is a mistake, sign in with the right account or contact an administrator."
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
