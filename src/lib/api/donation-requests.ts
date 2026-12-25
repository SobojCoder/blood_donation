
const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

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

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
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

  const response = await fetch(
    `${BASE_URL}/donation-requests?${params.toString()}`,
    {
      cache: "no-store",
    }
  );

  const result: ApiResponse<DonationRequest[]> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch donation requests.");
  }

  return result.data;
};

// Get Single Donation Request
export const getDonationRequestById = async (
  id: string
): Promise<DonationRequest> => {
  const response = await fetch(`${BASE_URL}/donation-requests/${id}`, {
    cache: "no-store",
  });

  const result: ApiResponse<DonationRequest> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch donation request.");
  }

  return result.data;
};
