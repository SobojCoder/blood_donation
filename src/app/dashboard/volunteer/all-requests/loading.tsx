import { TableSkeleton } from "@/components/ui/skeleton";

export default function VolunteerAllRequestsLoading() {
  return <TableSkeleton rows={8} label="Loading donation requests..." />;
}
