import { FormSkeleton } from "@/components/ui/skeleton";

export default function DonorEditDonationRequestLoading() {
  return <FormSkeleton label="Loading donation request..." fields={8} />;
}
