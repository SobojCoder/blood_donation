import { SkeletonLoader, TableSkeleton } from "@/components/ui/skeleton";

export default function MyDonationsLoading() {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <SkeletonLoader className="h-8 w-56" />
          <SkeletonLoader className="mt-2.5 h-4 w-96 max-w-full" />
        </div>
        <div className="flex gap-2">
          <SkeletonLoader className="h-10 w-28" />
          <SkeletonLoader className="h-10 w-36" />
        </div>
      </div>

      <div className="mt-6 grid gap-2 rounded-2xl border border-gray-100 bg-white p-2 shadow-sm sm:grid-cols-2">
        <SkeletonLoader className="h-12" />
        <SkeletonLoader className="h-12" />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <SkeletonLoader
            key={index}
            className="h-7 w-20"
            rounded="rounded-full"
          />
        ))}
      </div>

      <TableSkeleton
        rows={4}
        label="Loading your donation requests..."
        className="mt-5"
      />
    </div>
  );
}
