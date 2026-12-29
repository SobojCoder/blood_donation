import { SkeletonLoader, TableSkeleton } from "@/components/ui/skeleton";

export default function MyDonationRequestsLoading() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <SkeletonLoader className="h-8 w-64 max-w-full" />
          <SkeletonLoader className="mt-2.5 h-4 w-72 max-w-full" />
        </div>
        <SkeletonLoader className="h-10 w-32" />
      </div>
      <TableSkeleton
        rows={5}
        label="Loading your donation requests..."
        className="mt-6"
      />
    </div>
  );
}
