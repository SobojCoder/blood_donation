"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HeartHandshake, History } from "lucide-react";

import GiveFundModal from "@/components/funding/give-fund-modal";
import FundingHistoryTable from "@/components/funding/funding-history-table";
import { getAllFundings, type FundingRecord } from "@/lib/funding/funding";

export default function FundingPage() {
  const [isGiveFundOpen, setIsGiveFundOpen] = useState(false);

  const [fundingRecords, setFundingRecords] = useState<FundingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadFundings() {
      setLoading(true);
      setError("");

      try {
        const records = await getAllFundings();

        if (!ignore) {
          setFundingRecords(records);
          setError("");
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadFundings();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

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
                Funding
              </h1>

              <p className="mt-3 max-w-2xl text-sm font-medium text-rose-50 sm:text-base">
                Support our organization and help us save more lives.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <Link
                href="/funding/history"
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:w-auto"
              >
                <History size={18} />
                My Funding History
              </Link>

              <button
                type="button"
                onClick={() => setIsGiveFundOpen(true)}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-rose-600 shadow-lg shadow-rose-900/10 transition hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:w-auto"
              >
                <HeartHandshake size={18} />
                Give Fund
              </button>
            </div>

          </div>
        </header>

        {/* Funding History */}
        <section className="mt-8">

          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

            {/* Table Header */}
            <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Funding History
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  A record of contributions from our generous donors.
                </p>
              </div>

              {!loading && !error && fundingRecords.length > 0 && (
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-600">
                  <HeartHandshake size={14} />

                  {fundingRecords.length}{" "}
                  {fundingRecords.length === 1
                    ? "Contribution"
                    : "Contributions"}
                </span>
              )}

            </div>

            <FundingHistoryTable
              records={fundingRecords}
              loading={loading}
              error={error}
              onRetry={() => setReloadKey((key) => key + 1)}
              loadingLabel="Loading funding records..."
              emptyTitle="No funding records yet"
              emptyDescription="Funding contributions will appear here once donors start giving."
            />

          </div>
        </section>

      </div>

      {/* Give Fund Modal */}
      {isGiveFundOpen && (
        <GiveFundModal
          onClose={() => setIsGiveFundOpen(false)}
        />
      )}

    </main>
  );
}
