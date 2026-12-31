"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Droplet,
  MapPin,
  Plus,
  RefreshCw,
} from "lucide-react";

import {
  getDonationRequests,
  type DonationRequest,
} from "@/lib/api/donation-requests";
import { authClient } from "@/lib/auth/auth-client";
import DonationRequestModal from "@/components/donation-request-modal";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  ErrorState,
  NetworkError,
  isNetworkErrorMessage,
} from "@/components/ui/error-state";
import { CardGridSkeleton } from "@/components/ui/skeleton";

export default function DonationRequestsPage() {
  const { data: session } = authClient.useSession();
  const currentEmail = session?.user.email?.trim().toLowerCase();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [networkError, setNetworkError] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<DonationRequest | null>(
    null,
  );

  // Load Donation Requests
  const loadRequests = async () => {
    try {
      setLoading(true);
      setError("");
      setNetworkError(false);

      const data = await getDonationRequests();
      setRequests(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load donation requests.";
      setNetworkError(isNetworkErrorMessage(message));
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Donation Requests
  useEffect(() => {
    let active = true;

    const fetchRequests = async () => {
      try {
        const data = await getDonationRequests();

        if (active) {
          setRequests(data);
          setError("");
          setNetworkError(false);
        }
      } catch (err) {
        if (active) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load donation requests.";
          setNetworkError(isNetworkErrorMessage(message));
          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchRequests();

    return () => {
      active = false;
    };
  }, []);

  // Show Only Pending Requests
  const pendingRequests = requests.filter((item) => item.status === "pending");

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Blood Donation Requests
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Help save lives by responding to blood donation requests.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={loadRequests}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-100 disabled:cursor-wait disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <Link
              href={`/dashboard/${session?.user.role}/create-donation-request`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              <Plus size={18} />
              Create Request
            </Link>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-8">
            <CardGridSkeleton
              count={6}
              label="Loading donation requests..."
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-8">
            {networkError ? (
              <NetworkError onRetry={loadRequests} />
            ) : (
              <ErrorState
                title="Could not load donation requests"
                description={error}
                onRetry={loadRequests}
                className="animate-fade-in"
              />
            )}
          </div>
        )}

        {/* Results Count */}
        {!loading && !error && (
          <div className="mb-5 mt-8">
            <p className="text-sm font-semibold text-gray-500">
              {pendingRequests.length} Pending Donation Requests Found
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && pendingRequests.length === 0 && (
          <EmptyState
            icon={Droplet}
            title="No pending donation requests"
            description="There are no pending donation requests available right now. Check back later or create a request if someone needs help."
            className="mt-8"
            action={
              <Link
                href="/dashboard/donor/create-donation-request"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                <Plus size={16} />
                Create a request
              </Link>
            }
          />
        )}

        {/* Donation Cards */}
        {!loading && !error && pendingRequests.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pendingRequests.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Blood Group */}
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50">
                    <Droplet size={30} className="text-rose-600" />
                  </div>

                  <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-extrabold text-rose-600">
                    {item.bloodGroup}
                  </span>
                </div>

                {/* Recipient */}
                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  {item.recipientName}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Requested by {item.requester}
                </p>

                {/* Details */}
                <div className="mt-5 space-y-3">
                  <div className="flex items-start gap-3 text-sm text-gray-600">
                    <MapPin
                      size={18}
                      className="mt-0.5 shrink-0 text-rose-500"
                    />

                    <div>
                      <p className="font-semibold text-gray-800">
                        {item.hospitalName}
                      </p>

                      <p>
                        {item.hospitalAddress}, {item.recipientUpazila},{" "}
                        {item.recipientDistrict}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <CalendarDays
                      size={18}
                      className="shrink-0 text-rose-500"
                    />

                    <p>
                      {new Date(item.donationDate).toLocaleDateString("en-GB")}
                      {" at "}
                      {item.donationTime}
                    </p>
                  </div>
                </div>

                {/* Message */}
                {item.requestMessage && (
                  <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
                    {item.requestMessage}
                  </p>
                )}

                {/* Status */}
                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-xs font-semibold uppercase text-gray-400">
                    Status
                  </span>

                  <StatusBadge status={item.status} />
                </div>

                {/* Response action: hidden for the request creator */}
                {currentEmail &&
                currentEmail === item.requesterEmail.trim().toLowerCase() ? (
                  <div className="mt-4 block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 text-center text-sm font-bold text-gray-500">
                    Your Request
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedRequest(item)}
                    className="mt-4 block w-full rounded-xl border border-rose-600 py-3 text-center text-sm font-bold text-rose-600 transition hover:bg-rose-700 hover:text-white"
                  >
                    View Details
                    <ArrowRight size={16} className="ml-2 inline-block" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {selectedRequest && (
          <DonationRequestModal
            request={selectedRequest}
            onClose={() => setSelectedRequest(null)}
            onUpdated={loadRequests}
          />
        )}
      </div>
    </main>
  );
}
