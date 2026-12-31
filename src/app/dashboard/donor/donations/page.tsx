"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  HeartHandshake,
  Inbox,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  getDonationRequests,
  type DonationRequest,
} from "@/lib/api/donation-requests";
import {
  deleteDonationRequest,
  updateDonationRequestStatus,
} from "@/lib/action/donation-requests";
import {
  getPermittedNextStatuses,
  isRequestOwner,
} from "@/lib/donation-request-permissions";
import DonationRequestsTable, {
  STATUS_FILTERS,
  STATUS_LABELS,
  type DonationRequestStatus,
  type DonationStatusFilter,
  type DonationsTab,
} from "@/components/dashboard/donation-requests-table";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineErrorBanner } from "@/components/ui/error-state";
import { TableSkeleton } from "@/components/ui/skeleton";

const PAGE_SIZE = 5;

function dedupeRequests(requests: DonationRequest[]) {
  return Array.from(
    new Map(requests.map((request) => [request._id, request])).values(),
  );
}

export default function MyDonationsPage() {
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user.email;
  const role = session?.user.role;

  const [createdRequests, setCreatedRequests] = useState<DonationRequest[]>(
    [],
  );
  const [willDonateRequests, setWillDonateRequests] = useState<
    DonationRequest[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<DonationsTab>("created");
  const [statusFilter, setStatusFilter] =
    useState<DonationStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!email) return;

    let active = true;
    const normalizedEmail = email.trim().toLowerCase();

    Promise.all([
      getDonationRequests({ requesterEmail: email }),
      getDonationRequests({ responderEmail: email }),
    ])
      .then(([created, responded]) => {
        if (!active) return;

        // Requests created by the current donor.
        const ownRequests = dedupeRequests(created).filter(
          (item) =>
            item.requesterEmail?.trim().toLowerCase() === normalizedEmail,
        );
        const ownRequestIds = new Set(ownRequests.map((item) => item._id));

        // Requests by other users that the current donor agreed to donate to.
        const agreedRequests = dedupeRequests(responded).filter((item) => {
          const isCurrentDonor =
            item.responderEmail?.trim().toLowerCase() === normalizedEmail;
          const isOwnRequest =
            item.requesterEmail?.trim().toLowerCase() === normalizedEmail;

          return isCurrentDonor && !isOwnRequest && !ownRequestIds.has(item._id);
        });

        setCreatedRequests(ownRequests);
        setWillDonateRequests(agreedRequests);
        setError("");
      })
      .catch((fetchError) => {
        if (!active) return;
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

  function handleRefresh() {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  function selectTab(tab: DonationsTab) {
    setActiveTab(tab);
    setStatusFilter("all");
    setPage(1);
  }

  function selectStatus(status: DonationStatusFilter) {
    setStatusFilter(status);
    setPage(1);
  }

  async function handleStatusChange(
    id: string,
    status: DonationRequestStatus,
  ) {
    if (!email) return;

    const activeList =
      activeTab === "created" ? createdRequests : willDonateRequests;
    const currentRequest = activeList.find((item) => item._id === id);

    if (!currentRequest) return;

    const allowedStatuses = getPermittedNextStatuses(currentRequest, {
      email,
      role,
    });

    if (!allowedStatuses.includes(status)) {
      toast.error("This status change is not allowed for your account.");
      return;
    }

    setUpdatingId(id);
    setError("");

    try {
      const updatedRequest = await updateDonationRequestStatus(id, status);

      if (
        activeTab === "willDonate" &&
        currentRequest.status === "inprogress" &&
        status === "pending"
      ) {
        setWillDonateRequests((previous) =>
          previous.filter((item) => item._id !== id),
        );
        toast.success(
          "Your donation commitment was canceled. The request is available for other donors again.",
        );
      } else {
        setCreatedRequests((previous) =>
          previous.map((item) => (item._id === id ? updatedRequest : item)),
        );
        setWillDonateRequests((previous) =>
          previous.map((item) => (item._id === id ? updatedRequest : item)),
        );
        toast.success(`Status updated to ${STATUS_LABELS[status]}.`);
      }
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
  }

  function handleDeleteRequest(request: DonationRequest) {
    if (!email || !isRequestOwner(request, email)) {
      toast.error("You can only delete your own donation requests.");
      return;
    }

    if (activeTab !== "created") {
      toast.error(
        "You can only delete requests that you created, not requests you agreed to donate to.",
      );
      return;
    }

    setDeleteTarget(request);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting || !email) return;

    if (!isRequestOwner(deleteTarget, email)) {
      toast.error("You can only delete your own donation requests.");
      setDeleteTarget(null);
      return;
    }

    setDeleting(true);
    setError("");

    try {
      await deleteDonationRequest(deleteTarget._id);
      setCreatedRequests((previous) =>
        previous.filter((item) => item._id !== deleteTarget._id),
      );
      setWillDonateRequests((previous) =>
        previous.filter((item) => item._id !== deleteTarget._id),
      );
      setDeleteTarget(null);
      toast.success("Donation request permanently deleted.");
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete donation request.";
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  if (isPending) {
    return (
      <TableSkeleton rows={4} label="Loading your donation requests..." />
    );
  }

  if (!email) return null;

  const activeRequests =
    activeTab === "created" ? createdRequests : willDonateRequests;
  const filteredRequests =
    statusFilter === "all"
      ? activeRequests
      : activeRequests.filter((item) => item.status === statusFilter);
  const activeFilterLabel =
    STATUS_FILTERS.find((filter) => filter.value === statusFilter)?.label ??
    "selected";

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleRequests = filteredRequests.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            My Donations
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage donation requests you created and requests you agreed to
            donate to.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <Link
            href="/dashboard/donor/create-donation-request"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
          >
            <Plus size={17} />
            Create Request
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="My donations views"
        className="mt-6 grid gap-2 rounded-2xl border border-gray-100 bg-white p-2 shadow-sm sm:grid-cols-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "created"}
          onClick={() => selectTab("created")}
          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition ${
            activeTab === "created"
              ? "bg-rose-600 text-white shadow-lg shadow-rose-200"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <FileText size={18} />
            My Created Requests
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
              activeTab === "created"
                ? "bg-white/20 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {createdRequests.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "willDonate"}
          onClick={() => selectTab("willDonate")}
          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition ${
            activeTab === "willDonate"
              ? "bg-rose-600 text-white shadow-lg shadow-rose-200"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <HeartHandshake size={18} />
            Requests I Will Donate
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
              activeTab === "willDonate"
                ? "bg-white/20 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {willDonateRequests.length}
          </span>
        </button>
      </div>

      {/* Status filters */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
          <Filter size={14} />
          Status
        </span>

        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.value;

          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => selectStatus(filter.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-rose-600 text-white shadow-sm"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-rose-200 hover:text-rose-600"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {error && (
        <InlineErrorBanner
          className="mt-5"
          message={error}
          onRetry={handleRefresh}
          retrying={loading}
        />
      )}

      {/* Content */}
      <div className="mt-5">
        {loading ? (
          <TableSkeleton rows={4} label="Loading donation requests..." />
        ) : filteredRequests.length === 0 ? (
          statusFilter !== "all" ? (
            <EmptyState
              icon={Inbox}
              title={`No ${activeFilterLabel.toLowerCase()} requests in this tab.`}
              description="Try another status filter or view all requests."
              action={
                <button
                  type="button"
                  onClick={() => selectStatus("all")}
                  className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700"
                >
                  Clear filter
                </button>
              }
            />
          ) : activeTab === "created" ? (
            <EmptyState
              icon={Inbox}
              title="No donation requests created yet."
              description="Create a request when you need blood for someone you care about."
              action={
                <Link
                  href="/dashboard/donor/create-donation-request"
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700"
                >
                  <Plus size={16} />
                  Create a request
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={HeartHandshake}
              title="No requests you agreed to donate to yet."
              description="Browse pending requests and respond to someone who needs your blood group."
              action={
                <Link
                  href="/donation-requests"
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700"
                >
                  <HeartHandshake size={16} />
                  Browse pending requests
                </Link>
              }
            />
          )
        ) : (
          <>
            <DonationRequestsTable
              requests={visibleRequests}
              tab={activeTab}
              viewerEmail={email}
              viewerRole={role}
              updatingId={updatingId}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteRequest}
            />

            <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-xs font-medium text-gray-500">
                Showing {startIndex + 1}–{startIndex + visibleRequests.length} of{" "}
                {filteredRequests.length}{" "}
                {activeTab === "created" ? "created" : "agreed"} request
                {filteredRequests.length === 1 ? "" : "s"}
              </p>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>

                  <span className="text-xs font-bold text-gray-600">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => setPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {deleteTarget && (
        <ConfirmationDialog
          titleId="delete-donor-request-title"
          title="Delete Donation Request?"
          description={
            <>
              Are you sure you want to permanently delete the donation request
              for{" "}
              <span className="font-bold text-gray-800">
                {deleteTarget.recipientName}
              </span>
              ? This action cannot be undone.
            </>
          }
          confirmLabel="Delete Permanently"
          loadingLabel="Deleting..."
          icon={Trash2}
          tone="danger"
          loading={deleting}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
