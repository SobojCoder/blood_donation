import { CardGridSkeleton, SkeletonLoader } from "@/components/ui/skeleton";

export default function DonationRequestsLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <SkeletonLoader className="h-9 w-72 max-w-full" />
            <SkeletonLoader className="mt-3 h-4 w-96 max-w-full" />
          </div>
          <div className="flex gap-3">
            <SkeletonLoader className="h-11 w-28" />
            <SkeletonLoader className="h-11 w-36" />
          </div>
        </div>

        <CardGridSkeleton
          count={6}
          label="Loading donation requests..."
          className="mt-8"
        />
      </div>
    </main>
  );
}
