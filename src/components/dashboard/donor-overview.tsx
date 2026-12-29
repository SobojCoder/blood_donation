"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Eye,
  Inbox,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  getDonationRequests,
  type DonationRequest,
  type DonationRequestStatus,
} from "@/lib/api/donation-requests";
import {
  deleteDonationRequest,
  updateDonationRequestStatus,
} from "@/lib/action/donation-requests";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { SkeletonLoader } from "@/components/ui/skeleton";
import OverviewWelcome from "@/components/dashboard/overview-welcome";

const RECENT_LIMIT = 3;

const DONOR_PLACEHOLDERS: Record<
  Exclude<DonationRequestStatus, "inprogress">,
  string
> = {
  pending: "Awaiting donor",
  done: "Not displayed",
  canceled: "Not applicable",
};

function normalizeEmail(email?: string | null) {
  return (email ?? "").trim().toLowerCase();
}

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

function RecentRequestsSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
    >
      <span className="sr-only">Loading your recent donation requests...</span>
      <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
        <SkeletonLoader className="h-5 w-56" />
        <SkeletonLoader className="mt-2 h-4 w-72 max-w-full" />
      </div>
      <div className="space-y-3 p-5 sm:p-6">
        <SkeletonLoader className="h-10" rounded="rounded-lg" />
        {Array.from({ length: RECENT_LIMIT }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-[1fr_auto] items-center gap-4 py-2"
          >
            <div className="space-y-2">
              <SkeletonLoader className="h-4 w-40 max-w-full" />
              <SkeletonLoader className="h-3 w-56 max-w-full" />
            </div>
            <SkeletonLoader className="h-8 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DonorOverview() {
  const { data: session, isPending } = authClient.useSession();
  const userEmail = session?.user?.email;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isPending || !userEmail) return;

    let active = true;
    const normalizedEmail = normalizeEmail(userEmail);

    async function loadRequests() {
      setLoading(true);
      setError("");

      try {
        const data = await getDonationRequests({
          requesterEmail: userEmail,
        });

        if (!active) return;

        const ownRequests = data
          .filter(
            (item) =>
              normalizeEmail(item.requesterEmail) === normalizedEmail,
          )
          .sort((a, b) => {
            const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return bTime - aTime;
          });

        setRequests(ownRequests);
      } catch (fetchError) {
        if (!active) return;

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load your donation requests.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRequests();

    return () => {
      active = false;
    };
  }, [isPending, userEmail, reloadKey]);

  function handleRetry() {
    if (loading) return;
    setReloadKey((key) => key + 1);
  }

  async function handleStatusUpdate(
    request: DonationRequest,
    status: "done" | "canceled",
  ) {
    if (updatingId) return;

    if (
      normalizeEmail(request.requesterEmail) !== normalizeEmail(userEmail)
    ) {
      toast.error("You can only update your own donation requests.");
      return;
    }

    if (request.status !== "inprogress") {
      toast.error("Only in-progress requests can be completed or canceled.");
      return;
    }

    setUpdatingId(request._id);

    try {
      const updated = await updateDonationRequestStatus(request._id, status);

      setRequests((previous) =>
        previous.map((item) =>
          item._id === updated._id ? updated : item,
        ),
      );

      toast.success(
        status === "done"
          ? "Donation request marked as done."
          : "Donation request canceled.",
      );
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update donation request status.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget || deleting) return;

    if (
      normalizeEmail(deleteTarget.requesterEmail) !==
      normalizeEmail(userEmail)
    ) {
      toast.error("You can only delete your own donation requests.");
      setDeleteTarget(null);
      return;
    }

    setDeleting(true);

    try {
      await deleteDonationRequest(deleteTarget._id);
      setRequests((previous) =>
        previous.filter((item) => item._id !== deleteTarget._id),
      );
      setDeleteTarget(null);
      toast.success("Donation request deleted successfully.");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete donation request.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const recentRequests = requests.slice(0, RECENT_LIMIT);
  const showLoading = loading || isPending;

  if (!isPending && !userEmail) return null;

  return (
    <div className="space-y-5 sm:space-y-6">
      <OverviewWelcome
        role="donor"
        eyebrow="Donor overview"
        description="Track your recent donation requests and manage them from one place."
      />

      {showLoading ? (
        <RecentRequestsSkeleton />
      ) : error ? (
        <ErrorState
          title="Could not load your donation requests"
          description={error}
          onRetry={handleRetry}
          retrying={loading}
        />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No donation requests yet"
          description="You haven't created any donation requests. Create one when someone needs blood."
          action={
            <Link
              href="/dashboard/donor/create-donation-request"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
            >
              <Plus size={16} aria-hidden="true" />
              Create Donation Request
            </Link>
          }
        />
      ) : (
        <section
          aria-labelledby="recent-donation-requests-heading"
          className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
        >
          <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2
                id="recent-donation-requests-heading"
                className="text-lg font-extrabold text-gray-900"
              >
                Recent Donation Requests
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your {recentRequests.length} most recent donation request
                {recentRequests.length === 1 ? "" : "s"}.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
              {requests.length} total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1280px] text-left text-sm">
              <caption className="sr-only">
                Your most recent donation requests with status and actions
              </caption>

              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Recipient Name
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Recipient Location
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Donation Date
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Donation Time
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Blood Group
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Donation Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Donor Information
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3.5 text-right font-semibold"
                  >
                    Action Buttons
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-gray-600">
                {recentRequests.map((item) => {
                  const isUpdating = updatingId === item._id;
                  const canUpdateStatus = item.status === "inprogress";

                  return (
                    <tr
                      key={item._id}
                      className="align-top transition hover:bg-gray-50/70"
                    >
                      <td className="px-4 py-4">
                        <p className="font-bold text-gray-900">
                          {item.recipientName}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="flex items-start gap-1.5 font-medium text-gray-700">
                          <MapPin
                            size={14}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-gray-400"
                          />
                          <span>
                            {item.recipientDistrict}, {item.recipientUpazila}
                          </span>
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <p className="flex items-center gap-1.5 font-medium text-gray-700">
                          <CalendarDays
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-gray-400"
                          />
                          {formatDate(item.donationDate)}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <p className="flex items-center gap-1.5 font-medium text-gray-700">
                          <Clock
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-gray-400"
                          />
                          {item.donationTime}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="inline-flex min-w-12 items-center justify-center rounded-full bg-rose-50 px-3 py-1 font-bold text-rose-600">
                          {item.bloodGroup}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <StatusBadge status={item.status} />
                        {isUpdating && (
                          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-gray-400">
                            <LoadingSpinner size={12} />
                            Updating...
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {item.status === "inprogress" ? (
                          <div>
                            <p className="flex items-center gap-1.5 font-semibold text-gray-800">
                              <UserRound
                                size={14}
                                aria-hidden="true"
                                className="shrink-0 text-gray-400"
                              />
                              {item.responderName?.trim() ||
                                "Assigned donor"}
                            </p>
                            <p className="mt-0.5 break-all text-xs text-gray-500">
                              {item.responderEmail?.trim() ||
                                "Email not available"}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-gray-400">
                            {
                              DONOR_PLACEHOLDERS[
                                item.status as Exclude<
                                  DonationRequestStatus,
                                  "inprogress"
                                >
                              ]
                            }
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col items-end gap-2">
                          {canUpdateStatus && (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(item, "done")
                                }
                                disabled={updatingId !== null}
                                title={`Mark request for ${item.recipientName} as done`}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                              >
                                {isUpdating ? (
                                  <LoadingSpinner size={13} />
                                ) : (
                                  <Check size={13} aria-hidden="true" />
                                )}
                                Done
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(item, "canceled")
                                }
                                disabled={updatingId !== null}
                                title={`Cancel request for ${item.recipientName}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                              >
                                <X size={13} aria-hidden="true" />
                                Cancel
                              </button>
                            </div>
                          )}

                          <div className="flex items-center justify-end gap-0.5">
                            <Link
                              href={`/dashboard/donor/requests/${item._id}`}
                              title="View"
                              aria-label={`View request for ${item.recipientName}`}
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                            >
                              <Eye size={16} aria-hidden="true" />
                            </Link>

                            <Link
                              href={`/dashboard/donor/requests/${item._id}/edit`}
                              title="Edit"
                              aria-label={`Edit request for ${item.recipientName}`}
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                            >
                              <Pencil size={16} aria-hidden="true" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              title="Delete"
                              aria-label={`Delete request for ${item.recipientName}`}
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
            <Link
              href="/dashboard/my-donation-requests"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
            >
              View My All Requests
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {deleteTarget && (
        <ConfirmationDialog
          titleId="delete-donation-request-title"
          title="Delete donation request?"
          description={
            <>
              This will permanently delete the donation request for{" "}
              <span className="font-bold text-gray-800">
                {deleteTarget.recipientName}
              </span>
              . This action cannot be undone.
            </>
          }
          confirmLabel="Delete Request"
          loadingLabel="Deleting..."
          icon={Trash2}
          tone="danger"
          loading={deleting}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}
