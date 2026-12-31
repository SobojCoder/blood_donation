"use client";

import { authClient } from "@/lib/auth/auth-client";
import AdminDonationRequestsTable from "@/components/dashboard/admin-donation-requests-table";
import { TableSkeleton } from "@/components/ui/skeleton";

export default function VolunteerAllRequestsPage() {
  const { data: session, isPending } = authClient.useSession();
  const adminEmail = session?.user.email?.trim() ?? "";

  if (isPending) {
    return (
      <TableSkeleton rows={6} label="Loading your volunteer workspace..." />
    );
  }

  // DashboardShell handles unauthenticated and wrong-role redirects.
  if (!adminEmail || session?.user?.role !== "volunteer") return null;

  return (
    <AdminDonationRequestsTable
      adminEmail={adminEmail}
      viewerRole="volunteer"
      canDelete={false}
    />
  );
}
