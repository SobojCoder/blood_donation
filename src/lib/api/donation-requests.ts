const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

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
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: "pending" | "inprogress" | "done" | "canceled";
};


type DonationRequestQuery = {
  searchTerm?: string;
  bloodGroup?: string;
  requesterEmail?: string;
  responderEmail?: string;
  district?: string;
  upazila?: string;
};


export const getDonationRequests = async (
  query: DonationRequestQuery = {}
): Promise<DonationRequest[]> => {
  const params = new URLSearchParams();

  if (query.searchTerm) params.set("searchTerm", query.searchTerm);
  if (query.bloodGroup) params.set("bloodGroup", query.bloodGroup);
  if (query.requesterEmail) params.set("requesterEmail", query.requesterEmail.trim().toLowerCase());
  if (query.responderEmail) params.set("responderEmail", query.responderEmail.trim().toLowerCase());
  if (query.district) params.set("district", query.district);
  if (query.upazila) params.set("upazila", query.upazila);

  const response = await fetch(
    `${BASE_URL}/donation-requests?${params.toString()}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch donation requests");
  }

  const result = await response.json();

  return result.data;
};