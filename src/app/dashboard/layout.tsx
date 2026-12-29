import { Suspense } from "react";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { DashboardShellSkeleton } from "@/components/ui/skeleton";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardShellSkeleton label="Loading dashboard..." />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
