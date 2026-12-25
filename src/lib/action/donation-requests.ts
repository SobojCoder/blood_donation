
import type {
  DonationRequest,
  DonationRequestStatus,
  BloodGroup,
} from "@/lib/api/donation-requests";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export type { BloodGroup };

export const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export type CreateDonationRequest = {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  hospitalAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
};

export type UpdateDonationRequest = Partial<CreateDonationRequest>;

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

// Create Donation Request
export const createDonationRequest = async (
  payload: CreateDonationRequest
): Promise<DonationRequest> => {
  const response = await fetch(`${BASE_URL}/donation-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const result: ApiResponse<DonationRequest> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to create donation request.");
  }

  return result.data;
};

// Update Donation Request Status
export const updateDonationRequestStatus = async (
  id: string,
  status: DonationRequestStatus
): Promise<DonationRequest> => {
  const response = await fetch(
    `${BASE_URL}/donation-requests/${id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ status }),
    }
  );

  const result: ApiResponse<DonationRequest> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update donation status.");
  }

  return result.data;
};

// Edit Donation Request
export const updateDonationRequest = async (
  id: string,
  payload: UpdateDonationRequest
): Promise<DonationRequest> => {
  const response = await fetch(`${BASE_URL}/donation-requests/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const result: ApiResponse<DonationRequest> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update donation request.");
  }

  return result.data;
};

// Permanently Delete Donation Request
export const deleteDonationRequest = async (
  id: string
): Promise<DonationRequest> => {
  const response = await fetch(`${BASE_URL}/donation-requests/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  const result: ApiResponse<DonationRequest> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to delete donation request.");
  }

  return result.data;
};
