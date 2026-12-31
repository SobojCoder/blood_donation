import { apiRequest } from "@/lib/api/client";
import type { ManagedUser } from "@/lib/api/users";

export type DashboardStats = {
  totalUsers: number;
  totalDonors: number;
  recentUsers: ManagedUser[];
  totalFunding: number;
  fundingCurrency: string;
  totalDonationRequests: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  return apiRequest<DashboardStats>(
    "/stats",
    { method: "GET" },
    "Failed to load dashboard statistics.",
  );
}
