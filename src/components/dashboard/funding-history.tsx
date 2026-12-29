"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  HeartHandshake,
  Inbox,
  ReceiptText,
  RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  formatFundingAmount,
  formatFundingDate,
  FundingApiError,
  FUNDING_CURRENCY,
  getMyFundings,
  type FundingPaymentStatus,
  type FundingRecord,
} from "@/lib/funding/funding";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { SkeletonLoader } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const PAYMENT_STATUS_LABELS: Record<FundingPaymentStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  cancelled: "Cancelled",
};

const PAYMENT_STATUS_STYLES: Record<
  FundingPaymentStatus,
  { badge: string; dot: string }
> = {
  paid: {
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  pending: {
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  failed: {
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
  cancelled: {
    badge: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  },
};

function normalizePaymentStatus(
  status?: FundingPaymentStatus,
): FundingPaymentStatus {
  return status && status in PAYMENT_STATUS_LABELS ? status : "paid";
}

function FundingStatusBadge({ status }: { status?: FundingPaymentStatus }) {
  const normalized = normalizePaymentStatus(status);
  const styles = PAYMENT_STATUS_STYLES[normalized];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold",
        styles.badge,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", styles.dot)}
      />
      {PAYMENT_STATUS_LABELS[normalized]}
    </span>
  );
}

function getFundingTotals(records: FundingRecord[]) {
  const totals = new Map<string, number>();

  for (const record of records) {
    const currency = (record.currency || FUNDING_CURRENCY).toUpperCase();
    totals.set(currency, (totals.get(currency) ?? 0) + record.amount);
  }

  return Array.from(totals, ([currency, total]) => ({ currency, total }));
}

function getTransactionId(record: FundingRecord) {
  return record.transactionId || record.stripeSessionId || record._id;
}

export default function MyFundingHistory() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const userEmail = session?.user?.email;

  const [records, setRecords] = useState<FundingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (sessionPending) return;

    if (!userEmail) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    let ignore = false;

    async function loadFundings() {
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
            `/sign-in?callbackUrl=${encodeURIComponent(pathname)}`,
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

    loadFundings();

    return () => {
      ignore = true;
    };
  }, [sessionPending, userEmail, pathname, reloadKey, router]);

  function handleRefresh() {
    if (loading || sessionPending) return;
    setReloadKey((key) => key + 1);
  }

  const totals = getFundingTotals(records);
  const totalDisplay =
    totals.length > 0
      ? totals
          .map(({ currency, total }) => formatFundingAmount(total, currency))
          .join(" · ")
      : formatFundingAmount(0, FUNDING_CURRENCY);
  const showLoading = loading || sessionPending;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            My Funding History
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and track your previous contributions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={showLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            aria-hidden="true"
            className={showLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <section
        aria-label="Funding summary"
        className="mt-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <HeartHandshake size={24} aria-hidden="true" />
          </span>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Total Funded
            </p>

            {showLoading ? (
              <SkeletonLoader className="mt-2 h-7 w-32" />
            ) : error ? (
              <p className="mt-1 text-2xl font-extrabold text-gray-400">—</p>
            ) : (
              <p className="mt-1 text-2xl font-extrabold text-gray-900">
                {totalDisplay}
              </p>
            )}
          </div>
        </div>

        {!showLoading && !error && (
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700">
            <ReceiptText size={14} aria-hidden="true" />
            {records.length}{" "}
            {records.length === 1 ? "Contribution" : "Contributions"}
          </span>
        )}
      </section>

      {/* Funding History Table */}
      <section
        aria-labelledby="funding-history-heading"
        className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
      >
        <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
          <h2
            id="funding-history-heading"
            className="text-lg font-bold text-gray-900"
          >
            Your Contributions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Only successfully paid contributions are shown here.
          </p>
        </div>

        {showLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-64 flex-col items-center justify-center gap-3"
          >
            <LoadingSpinner size={36} className="text-rose-600" />
            <p className="text-sm font-medium text-gray-500">
              Loading your funding history...
            </p>
          </div>
        ) : error ? (
          <ErrorState
            title="Could not load your funding history"
            description={error}
            onRetry={handleRefresh}
            retrying={loading}
            className="border-0 shadow-none"
          />
        ) : records.length === 0 ? (
          <div className="px-4 py-10">
            <EmptyState
              icon={Inbox}
              title="No contributions yet"
              description="Once you complete a funding payment, it will appear here."
              action={
                <Link
                  href="/funding"
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                >
                  <HeartHandshake size={16} aria-hidden="true" />
                  Give Fund
                </Link>
              }
              className="border-0"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <caption className="sr-only">
                Your funding contributions, ordered by most recent confirmed
                payment
              </caption>

              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                    Serial Number
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                    Funding Amount
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                    Currency
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                    Payment Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                    Transaction ID
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                    Funding Date
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-gray-600">
                {records.map((record, index) => {
                  const transactionId = getTransactionId(record);
                  const currency = (
                    record.currency || FUNDING_CURRENCY
                  ).toUpperCase();

                  return (
                    <tr
                      key={record._id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-bold text-gray-500 sm:px-6">
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-extrabold text-rose-700 sm:px-6">
                        {formatFundingAmount(record.amount, currency)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-700">
                          {currency}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <FundingStatusBadge status={record.paymentStatus} />
                      </td>

                      <td className="px-5 py-4 sm:px-6">
                        <span
                          title={transactionId}
                          className="block max-w-[220px] truncate font-mono text-xs font-medium text-gray-700"
                        >
                          {transactionId}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <span className="inline-flex items-center gap-2 text-gray-600">
                          <CalendarDays
                            size={15}
                            aria-hidden="true"
                            className="shrink-0 text-gray-400"
                          />
                          {formatFundingDate(
                            record.paidAt || record.createdAt,
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
