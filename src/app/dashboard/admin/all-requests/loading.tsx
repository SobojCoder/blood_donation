import { TableSkeleton } from "@/components/ui/skeleton";

export default function AdminAllRequestsLoading() {
  return <TableSkeleton rows={8} label="Loading donation requests..." />;
}
