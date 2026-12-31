import { apiRequest } from "@/lib/api/client";
import type {
  DonationRequest,
  DonationRequestStatus,
  BloodGroup,
} from "@/lib/api/donation-requests";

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

// Create Donation Request
export const createDonationRequest = async (
  payload: CreateDonationRequest
): Promise<DonationRequest> => {
  return apiRequest<DonationRequest>(
    "/donation-requests",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
    "Failed to create donation request.",
  );
};

// Update Donation Request Status
export const updateDonationRequestStatus = async (
  id: string,
  status: DonationRequestStatus
): Promise<DonationRequest> => {
  return apiRequest<DonationRequest>(
    `/donation-requests/${id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
    "Failed to update donation status.",
  );
};

// Edit Donation Request
export const updateDonationRequest = async (
  id: string,
  payload: UpdateDonationRequest
): Promise<DonationRequest> => {
  return apiRequest<DonationRequest>(
    `/donation-requests/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
    "Failed to update donation request.",
  );
};

// Permanently Delete Donation Request
export const deleteDonationRequest = async (
  id: string
): Promise<DonationRequest> => {
  return apiRequest<DonationRequest>(
    `/donation-requests/${id}`,
    { method: "DELETE" },
    "Failed to delete donation request.",
  );
};
