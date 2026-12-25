import type {
  ManagedUser,
  UserRole,
  UserStatus,
} from "@/lib/api/users";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export type { UserRole, UserStatus };

export const USER_ROLES: UserRole[] = ["donor", "volunteer", "admin"];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

export const USER_STATUSES: UserStatus[] = ["active", "blocked"];

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: "Active",
  blocked: "Blocked",
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

// Update User Role (Admin only)
export const updateUserRole = async (
  id: string,
  role: UserRole
): Promise<ManagedUser> => {
  const response = await fetch(`${BASE_URL}/users/${id}/role`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ role }),
  });

  const result: ApiResponse<ManagedUser> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update user role.");
  }

  return result.data;
};

// Block or Unblock User (Admin only)
export const updateUserStatus = async (
  id: string,
  status: UserStatus
): Promise<ManagedUser> => {
  const response = await fetch(`${BASE_URL}/users/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ status }),
  });

  const result: ApiResponse<ManagedUser> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update user status.");
  }

  return result.data;
};
