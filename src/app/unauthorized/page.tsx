import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { StatusScreen } from "@/components/ui/status-screen";
import { BackButton } from "@/components/ui/back-button";

export const metadata: Metadata = {
  title: "Sign In Required | LifeDrop",
  description: "You need to sign in to access this page.",
};

export default function UnauthorizedPage() {
  return (
    <StatusScreen
      icon={LockKeyhole}
      eyebrow="Error 401"
      code="401"
      title="Sign in required"
      description="You need to be signed in to view this page. Please sign in with your LifeDrop account and try again."
      fullScreen={false}
      className="min-h-[70vh]"
      actions={
        <>
          <BackButton label="Go Back" fallbackHref="/" />
          <Link
            href="/sign-in"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
          >
            Sign In
          </Link>
        </>
      }
    />
  );
}
