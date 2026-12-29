import { TableSkeleton } from "@/components/ui/skeleton";

export default function AdminUsersLoading() {
  return <TableSkeleton rows={8} label="Loading user management..." />;
}
