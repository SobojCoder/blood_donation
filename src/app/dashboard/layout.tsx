import { Suspense } from "react";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <span className="h-12 w-12 animate-pulse rounded-2xl bg-rose-100" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
