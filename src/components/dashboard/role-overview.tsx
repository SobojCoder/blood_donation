"use client";

import type { DashboardRole } from "@/lib/dashboard";
import DonorOverview from "@/components/dashboard/donor-overview";
import StatsOverview from "@/components/dashboard/stats-overview";

export default function RoleOverview({ role }: { role: DashboardRole }) {
  if (role === "donor") {
    return <DonorOverview />;
  }

  return <StatsOverview role={role} />;
}
