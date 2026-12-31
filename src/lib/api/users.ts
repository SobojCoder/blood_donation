import { apiRequest } from "@/lib/api/client";

export type UserRole = "donor" | "admin" | "volunteer";
export type UserStatus = "active" | "blocked";

export type ManagedUser = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  status: UserStatus;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type UserQuery = {
  searchTerm?: string;
  role?: UserRole;
  status?: UserStatus;
};

// Get All Users
export const getUsers = async (
  query: UserQuery = {}
): Promise<ManagedUser[]> => {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value) {
      params.append(key, value);
    }
  });

  const queryString = params.toString();

  return apiRequest<ManagedUser[]>(
    `/users${queryString ? `?${queryString}` : ""}`,
    { method: "GET" },
    "Failed to fetch users.",
  );
};
