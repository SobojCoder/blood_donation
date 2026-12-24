import { DonationRequest } from "../api/donation-requests";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];
export type CreateDonationRequest = {
  requester: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  hospitalAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
};

export const createDonationRequest = async (
  payload: CreateDonationRequest
) => {
  const response = await fetch(`${BASE_URL}/donation-requests`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create donation request");
  }

  return result.data;
};

export async function updateDonationRequestStatus(
  id: string,
  status: DonationRequest["status"],
): Promise<DonationRequest> {
  const response = await fetch(
    `${BASE_URL}/donation-requests/${id}/status`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update status");
  }

  return result.data;
}