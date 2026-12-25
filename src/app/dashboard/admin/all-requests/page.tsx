"use client";

import { authClient } from "@/lib/auth/auth-client";
import AdminDonationRequestsTable from "@/components/dashboard/admin-donation-requests-table";

export default function AdminAllRequestsPage() {
  const { data: session, isPending } = authClient.useSession();
  const adminEmail = session?.user.email?.trim() ?? "";

  if (isPending) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="animate-pulse space-y-3">
          <div className="h-8 w-56 rounded-xl bg-gray-100" />
          <div className="h-12 rounded-xl bg-gray-50" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-16 rounded-xl bg-gray-50" />
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-gray-500">
          Loading your admin workspace...
        </p>
      </div>
    );
  }

  // DashboardShell redirects unauthenticated visitors to sign-in.
  if (!adminEmail) return null;

  return <AdminDonationRequestsTable adminEmail={adminEmail} />;
}
