"use client";

import { useState } from "react";
import {
  CalendarDays,
  HeartHandshake,
  Inbox,
} from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import GiveFundModal from "@/components/funding/give-fund-modal";

type FundingRecord = {
  id: string;
  donorName: string;
  amount: number;
  fundingDate: string; // ISO date, e.g. "2026-12-20"
};

// Sample/mock data for now. Replace with API data in the future.
const fundingRecords: FundingRecord[] = [
  {
    id: "funding-1",
    donorName: "Rahim Uddin",
    amount: 2000,
    fundingDate: "2026-12-20",
  },
  {
    id: "funding-2",
    donorName: "Ayesha Siddika",
    amount: 500,
    fundingDate: "2026-12-18",
  },
  {
    id: "funding-3",
    donorName: "Tanvir Ahmed",
    amount: 1000,
    fundingDate: "2026-12-15",
  },
  {
    id: "funding-4",
    donorName: "Nusrat Jahan",
    amount: 100,
    fundingDate: "2026-12-12",
  },
  {
    id: "funding-5",
    donorName: "Mahmudul Hasan",
    amount: 5000,
    fundingDate: "2026-12-08",
  },
  {
    id: "funding-6",
    donorName: "Farhana Akter",
    amount: 500,
    fundingDate: "2026-12-03",
  },
  {
    id: "funding-7",
    donorName: "Sabbir Rahman",
    amount: 2000,
    fundingDate: "2026-11-28",
  },
  {
    id: "funding-8",
    donorName: "Jannatul Ferdous",
    amount: 1000,
    fundingDate: "2026-11-21",
  },
];

function formatTaka(amount: number) {
  return `৳${amount.toLocaleString("en-US")}`;
}

function formatFundingDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function FundingEmptyState() {
  return (
    <div className="border-t border-gray-100 px-4 py-14 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <Inbox size={26} />
      </span>
      <h3 className="mt-4 text-lg font-bold text-gray-900">
        No funding records yet
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
        Funding contributions will appear here once donors start giving.
      </p>
    </div>
  );
}

export default function FundingPage() {
  const [isGiveFundOpen, setIsGiveFundOpen] = useState(false);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-500 px-6 py-8 text-white shadow-lg shadow-rose-100 sm:px-10 sm:py-10">
          {/* Decorative rings */}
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

            <button
              type="button"
              onClick={() => setIsGiveFundOpen(true)}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-rose-600 shadow-lg shadow-rose-900/10 transition hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:w-auto"
            >
              <HeartHandshake size={18} />
              Give Fund
            </button>
          </div>
        </header>

        {/* Funding History */}
        <section className="mt-8">
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Funding History
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  A record of contributions from our generous donors.
                </p>
              </div>

              {fundingRecords.length > 0 && (
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-600">
                  <HeartHandshake size={14} />
                  {fundingRecords.length}{" "}
                  {fundingRecords.length === 1
                    ? "Contribution"
                    : "Contributions"}
                </span>
              )}
            </div>

            {fundingRecords.length === 0 ? (
              <FundingEmptyState />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-6 py-3.5 font-semibold">
                        Serial Number
                      </th>
                      <th className="px-6 py-3.5 font-semibold">Donor Name</th>
                      <th className="px-6 py-3.5 font-semibold">
                        Fund Amount (৳)
                      </th>
                      <th className="px-6 py-3.5 font-semibold">
                        Funding Date
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 text-gray-600">
                    {fundingRecords.map((record, index) => (
                      <tr
                        key={record.id}
                        className="transition hover:bg-gray-50/70"
                      >
                        <td className="px-6 py-4 font-bold text-gray-500">
                          {String(index + 1).padStart(2, "0")}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={record.donorName}
                              size="sm"
                            />
                            <span className="whitespace-nowrap font-bold text-gray-900">
                              {record.donorName}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 font-extrabold text-rose-600">
                          {formatTaka(record.amount)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className="inline-flex items-center gap-2 text-gray-600">
                            <CalendarDays
                              size={15}
                              className="shrink-0 text-gray-400"
                            />
                            {formatFundingDate(record.fundingDate)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      {isGiveFundOpen && (
        <GiveFundModal onClose={() => setIsGiveFundOpen(false)} />
      )}
    </main>
  );
}
