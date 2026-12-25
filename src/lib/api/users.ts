const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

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

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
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
  const response = await fetch(
    `${BASE_URL}/users${queryString ? `?${queryString}` : ""}`,
    {
      cache: "no-store",
      credentials: "include",
    }
  );

  const result: ApiResponse<ManagedUser[]> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch users.");
  }

  return result.data;
};
