import { FundingSkeleton } from "@/components/ui/skeleton";

export default function FundingLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <FundingSkeleton label="Loading funding page..." />
    </main>
  );
}
