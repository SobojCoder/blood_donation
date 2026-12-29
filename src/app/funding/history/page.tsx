"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import FundingHistoryTable from "@/components/funding/funding-history-table";
import { FundingSkeleton } from "@/components/ui/skeleton";
import {
  FundingApiError,
  getMyFundings,
  type FundingRecord,
} from "@/lib/funding/funding";

export default function MyFundingHistoryPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const userEmail = session?.user?.email;

  const [records, setRecords] = useState<FundingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace(
        `/sign-in?callbackUrl=${encodeURIComponent("/funding/history")}`,
      );
    }
  }, [isPending, session?.user, router]);

  useEffect(() => {
    if (!userEmail) return;

    let ignore = false;

    async function loadMyFundings() {
      setLoading(true);
      setError("");

      try {
        const data = await getMyFundings();

        if (!ignore) {
          setRecords(data);
          setError("");
        }
      } catch (loadError) {
        if (ignore) return;

        if (loadError instanceof FundingApiError && loadError.status === 401) {
          router.replace(
            `/sign-in?callbackUrl=${encodeURIComponent("/funding/history")}`,
          );
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load your funding history.",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadMyFundings();

    return () => {
      ignore = true;
    };
  }, [userEmail, reloadKey, router]);

  if (isPending || !userEmail) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <FundingSkeleton label="Loading your funding history..." />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page Header */}
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-500 px-6 py-8 text-white shadow-lg shadow-rose-100 sm:px-10 sm:py-10">

          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />

          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full border-[35px] border-white/10" />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

            <div className="min-w-0">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                My Funding History
              </h1>

              <p className="mt-3 max-w-2xl text-sm font-medium text-rose-50 sm:text-base">
                Your confirmed contributions to LifeDrop.
              </p>
            </div>

            <Link
              href="/funding"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-rose-600 shadow-lg shadow-rose-900/10 transition hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:w-auto"
            >
              <ArrowLeft size={18} />
              Back to Funding
            </Link>

          </div>
        </header>

        {/* My Funding History */}
        <section className="mt-8">

          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

            <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Your Contributions
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Only successfully paid contributions are shown here.
                </p>
              </div>

              {!loading && !error && records.length > 0 && (
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-600">
                  <HeartHandshake size={14} />

                  {records.length}{" "}
                  {records.length === 1 ? "Contribution" : "Contributions"}
                </span>
              )}

            </div>

            <FundingHistoryTable
              records={records}
              loading={loading}
              error={error}
              onRetry={() => setReloadKey((key) => key + 1)}
              loadingLabel="Loading your funding history..."
              emptyTitle="No contributions yet"
              emptyDescription="Once you complete a funding payment, it will appear here."
            />

          </div>
        </section>

      </div>
    </main>
  );
}
