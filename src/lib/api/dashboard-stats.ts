import type { ManagedUser } from "@/lib/api/users";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export type DashboardStats = {
  totalUsers: number;
  totalDonors: number;
  recentUsers: ManagedUser[];
  totalFunding: number;
  fundingCurrency: string;
  totalDonationRequests: number;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}/stats`, {
      cache: "no-store",
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let result: ApiResponse<DashboardStats>;

  try {
    result = (await response.json()) as ApiResponse<DashboardStats>;
  } catch {
    throw new Error(
      response.ok
        ? "Unexpected response from the server."
        : "Failed to load dashboard statistics.",
    );
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to load dashboard statistics.",
    );
  }

  return result.data;
}
