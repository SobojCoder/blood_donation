import { Suspense } from "react";
import { FundingSkeleton } from "@/components/ui/skeleton";
import FundingSuccessContent from "./success-content";

export default function FundingSuccessPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <Suspense
        fallback={<FundingSkeleton label="Checking your payment..." />}
      >
        <FundingSuccessContent />
      </Suspense>
    </main>
  );
}
