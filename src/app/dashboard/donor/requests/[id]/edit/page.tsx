"use client";

import { useParams } from "next/navigation";
import DonorEditDonationRequest from "@/components/dashboard/donor-edit-donation-request";

export default function DonorEditDonationRequestPage() {
  const params = useParams<{ id: string }>();
  const requestId = Array.isArray(params.id) ? params.id[0] : params.id;

  return <DonorEditDonationRequest requestId={requestId} />;
}
