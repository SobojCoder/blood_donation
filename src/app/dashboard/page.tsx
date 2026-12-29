"use client";

import { authClient } from "@/lib/auth/auth-client";
import { isDashboardRole } from "@/lib/dashboard";
import RoleOverview from "@/components/dashboard/role-overview";
import { OverviewSkeleton } from "@/components/ui/skeleton";

export default function DashboardIndexPage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <OverviewSkeleton label="Loading your dashboard..." />;
  }

  if (!session?.user) {
    return null;
  }

  const role = isDashboardRole(session.user.role) ? session.user.role : "donor";

  return <RoleOverview role={role} />;
}
