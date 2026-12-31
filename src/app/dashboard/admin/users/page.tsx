"use client";

import { authClient } from "@/lib/auth/auth-client";
import AdminUsersTable from "@/components/dashboard/admin-users-table";
import { TableSkeleton } from "@/components/ui/skeleton";

export default function AdminUsersPage() {
  const { data: session, isPending } = authClient.useSession();
  const adminEmail = session?.user.email?.trim() ?? "";

  if (isPending) {
    return <TableSkeleton rows={6} label="Loading user management..." />;
  }

  // DashboardShell handles unauthenticated and wrong-role redirects.
  if (!adminEmail || session?.user?.role !== "admin") return null;

  return <AdminUsersTable adminEmail={adminEmail} />;
}
