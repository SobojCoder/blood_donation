"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";
import { isDashboardRole } from "@/lib/dashboard";
import { PageLoader } from "@/components/ui/loading-spinner";

export default function CreateDonationRequestRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace(
        `/sign-in?callbackUrl=${encodeURIComponent("/create-donation-request")}`,
      );
      return;
    }

    const role = isDashboardRole(session.user.role)
      ? session.user.role
      : "donor";
    router.replace(`/dashboard/${role}/create-donation-request`);
  }, [isPending, router, session?.user]);

  return (
    <PageLoader
      label="Opening the donation request form..."
      className="min-h-[60vh]"
    />
  );
}
