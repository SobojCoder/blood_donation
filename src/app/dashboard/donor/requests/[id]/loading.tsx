import { FormSkeleton } from "@/components/ui/skeleton";

export default function DonorDonationRequestDetailsLoading() {
  return <FormSkeleton label="Loading donation request..." fields={4} />;
}
