import { apiRequest } from "@/lib/api/client";

export type DonationRequestStatus =
  | "pending"
  | "inprogress"
  | "done"
  | "canceled";

export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-";

export type DonationRequest = {
  _id: string;
  requester: string;
  requesterEmail: string;
  responderEmail?: string | null;
  responderName?: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  hospitalAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: DonationRequestStatus;
  createdAt?: string;
  updatedAt?: string;
};

export type DonationRequestQuery = {
  searchTerm?: string;
  bloodGroup?: BloodGroup;
  status?: DonationRequestStatus;
  requesterEmail?: string;
  responderEmail?: string;
  district?: string;
  upazila?: string;
};

// Get All Donation Requests
export const getDonationRequests = async (
  query: DonationRequestQuery = {}
): Promise<DonationRequest[]> => {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value) {
      params.append(key, value);
    }
  });

  const queryString = params.toString();

  return apiRequest<DonationRequest[]>(
    `/donation-requests${queryString ? `?${queryString}` : ""}`,
    { method: "GET" },
    "Failed to fetch donation requests.",
  );
};

// Get Single Donation Request
export const getDonationRequestById = async (
  id: string
): Promise<DonationRequest> => {
  return apiRequest<DonationRequest>(
    `/donation-requests/${id}`,
    { method: "GET" },
    "Failed to fetch donation request.",
  );
};
