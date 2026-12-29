"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Inbox, Plus } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  getDonationRequests,
  type DonationRequest,
} from "@/lib/api/donation-requests";
import { updateDonationRequestStatus } from "@/lib/action/donation-requests";
import {
  DONATION_STATUS_LABELS,
  DONATION_STATUS_STYLES,
} from "@/components/ui/status-badge";
import { TableSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState, InlineErrorBanner } from "@/components/ui/error-state";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function MyDonationRequests() {
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user.email;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!email) return;

    let active = true;

    getDonationRequests({ requesterEmail: email })
      .then((data) => {
        if (!active) return;
        setRequests(data);
        setError("");
      })
      .catch((fetchError) => {
        if (!active) return;
        console.error("Donation Request Fetch Error:", fetchError);
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load your donation requests.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [email, reloadKey]);

  function handleRetry() {
    if (loading) return;
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  const handleStatusChange = async (
    id: string,
    status: DonationRequest["status"],
  ) => {
    if (updatingId) return;

    try {
      setUpdatingId(id);
      setError("");

      const updatedRequest = await updateDonationRequestStatus(id, status);

      setRequests((previous) =>
        previous.map((item) =>
          item._id === id ? updatedRequest : item,
        ),
      );
      toast.success(`Status updated to ${DONATION_STATUS_LABELS[status]}.`);
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : "Failed to update donation request status.";
      setError(message);
      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (isPending || (email && loading && requests.length === 0)) {
    return (
      <TableSkeleton
        rows={5}
        label="Loading your donation requests..."
      />
    );
  }

  if (!email) return null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            My Donation Requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Requests created with {email}
          </p>
        </div>

        <Link
          href="/dashboard/donor/create-donation-request"
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          <Plus size={17} />
          Create Request
        </Link>
      </div>

      {error && requests.length > 0 && (
        <InlineErrorBanner
          className="mt-6"
          message={error}
          onRetry={handleRetry}
          retrying={loading}
        />
      )}

      {loading && requests.length > 0 && (
        <p className="mt-6 flex items-center gap-2 text-sm font-medium text-gray-500">
          <LoadingSpinner size={15} />
          Refreshing your donation requests...
        </p>
      )}

      <div className="mt-6">
        {error && requests.length === 0 ? (
          <ErrorState
            title="Could not load your donation requests"
            description={error}
            onRetry={handleRetry}
            retrying={loading}
          />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No donation requests found"
            description="Requests created with your account will appear here so you can track their status."
            action={
              <Link
                href="/dashboard/donor/create-donation-request"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                <Plus size={16} />
                Create a request
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Recipient</th>
                  <th className="px-4 py-3 font-semibold">Blood</th>
                  <th className="px-4 py-3 font-semibold">Hospital</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-gray-600">
                {requests.map((item) => (
                  <tr key={item._id} className="align-top">
                    <td className="px-4 py-4">
                      <p className="font-bold text-gray-900">
                        {item.recipientName}
                      </p>
                      <p className="text-xs text-gray-400">
                        {item.recipientUpazila}, {item.recipientDistrict}
                      </p>
                    </td>

                    <td className="px-4 py-4 font-bold text-rose-600">
                      {item.bloodGroup}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800">
                        {item.hospitalName}
                      </p>
                      <p className="text-xs text-gray-400">
                        {item.hospitalAddress}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p>{formatDate(item.donationDate)}</p>
                      <p className="text-xs text-gray-400">
                        {item.donationTime}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={item.status}
                        disabled={updatingId === item._id}
                        aria-label={`Update status for ${item.recipientName}`}
                        onChange={(e) =>
                          handleStatusChange(
                            item._id,
                            e.target.value as DonationRequest["status"],
                          )
                        }
                        className={`rounded-lg border-0 px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-wait disabled:opacity-60 ${DONATION_STATUS_STYLES[item.status]}`}
                      >
                        {Object.entries(DONATION_STATUS_LABELS).map(
                          ([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ),
                        )}
                      </select>

                      {updatingId === item._id && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                          <LoadingSpinner size={11} />
                          Updating...
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
