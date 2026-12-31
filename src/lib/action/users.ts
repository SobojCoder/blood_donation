import { apiRequest } from "@/lib/api/client";
import type {
  ManagedUser,
  UserRole,
  UserStatus,
} from "@/lib/api/users";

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

// Update User Role (Admin only)
export const updateUserRole = async (
  id: string,
  role: UserRole
): Promise<ManagedUser> => {
  return apiRequest<ManagedUser>(
    `/users/${id}/role`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
    },
    "Failed to update user role.",
  );
};

// Block or Unblock User (Admin only)
export const updateUserStatus = async (
  id: string,
  status: UserStatus
): Promise<ManagedUser> => {
  return apiRequest<ManagedUser>(
    `/users/${id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
    "Failed to update user status.",
  );
};
