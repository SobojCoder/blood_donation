"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";
import { isDashboardRole } from "@/lib/dashboard";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    const role = isDashboardRole(session?.user.role) ? session.user.role : "donor";
    router.replace(`/dashboard/${role}`);
  }, [isPending, session, router]);

  return null;
}
