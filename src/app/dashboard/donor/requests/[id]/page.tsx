"use client";

import { useParams } from "next/navigation";
import DonorDonationRequestDetails from "@/components/dashboard/donor-donation-request-details";

export default function DonorDonationRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const requestId = Array.isArray(params.id) ? params.id[0] : params.id;

  return <DonorDonationRequestDetails requestId={requestId} />;
}
