"use client";

import { CalendarDays, Inbox, RefreshCw } from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  formatFundingAmount,
  formatFundingDate,
  FUNDING_CURRENCY,
  type FundingRecord,
} from "@/lib/funding/funding";

export default function FundingHistoryTable({
  records,
  loading,
  error,
  onRetry,
  loadingLabel = "Loading funding records...",
  emptyTitle = "No funding records yet",
  emptyDescription = "Funding contributions will appear here once donors start giving.",
}: {
  records: FundingRecord[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  loadingLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (loading) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-rose-100 border-t-rose-600" />

        <p className="text-sm font-medium text-gray-500">{loadingLabel}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="text-sm font-medium text-red-500">{error}</p>

        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-50 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="border-t border-gray-100 px-4 py-10">
        <EmptyState
          icon={Inbox}
          title={emptyTitle}
          description={emptyDescription}
          className="border-0"
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-6 py-3.5 font-semibold">Serial Number</th>
            <th className="px-6 py-3.5 font-semibold">Donor Name</th>
            <th className="px-6 py-3.5 font-semibold">
              Fund Amount ({FUNDING_CURRENCY})
            </th>
            <th className="px-6 py-3.5 font-semibold">Funding Date</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100 text-gray-600">
          {records.map((record, index) => (
            <tr
              key={record._id}
              className="transition hover:bg-gray-50/70"
            >
              <td className="px-6 py-4 font-bold text-gray-500">
                {String(index + 1).padStart(2, "0")}
              </td>

              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <UserAvatar name={record.donorName} size="sm" />

                  <span className="whitespace-nowrap font-bold text-gray-900">
                    {record.donorName}
                  </span>
                </div>
              </td>

              <td className="whitespace-nowrap px-6 py-4 font-extrabold text-rose-600">
                {formatFundingAmount(
                  record.amount,
                  record.currency || FUNDING_CURRENCY,
                )}
              </td>

              <td className="whitespace-nowrap px-6 py-4">
                <span className="inline-flex items-center gap-2 text-gray-600">
                  <CalendarDays
                    size={15}
                    className="shrink-0 text-gray-400"
                  />

                  {formatFundingDate(
                    record.paidAt || record.createdAt,
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
