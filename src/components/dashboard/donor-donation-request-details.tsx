"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  Droplet,
  HeartHandshake,
  Mail,
  MapPin,
  Pencil,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  getDonationRequestById,
  type DonationRequest,
  type DonationRequestStatus,
} from "@/lib/api/donation-requests";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorState } from "@/components/ui/error-state";
import { FormSkeleton } from "@/components/ui/skeleton";

const DONOR_PLACEHOLDERS: Record<
  Exclude<DonationRequestStatus, "inprogress">,
  string
> = {
  pending: "No donor assigned yet",
  done: "Donor information is hidden for completed requests",
  canceled: "Not applicable for a canceled request",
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
        month: "long",
        year: "numeric",
      });
}

function formatDateTime(value?: string) {
  if (!value) return "N/A";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

function DetailItem({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
        <Icon size={17} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          {label}
        </p>
        <div className="mt-0.5 text-sm font-semibold text-gray-800">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function DonorDonationRequestDetails({
  requestId,
}: {
  requestId: string;
}) {
  const { data: session, isPending } = authClient.useSession();
  const userEmail = session?.user?.email;

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isPending || !userEmail) return;

    let active = true;

    async function loadRequest() {
      setLoading(true);
      setError("");

      try {
        const data = await getDonationRequestById(requestId);

        if (active) {
          setRequest(data);
        }
      } catch (fetchError) {
        if (!active) return;

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load donation request.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRequest();

    return () => {
      active = false;
    };
  }, [isPending, userEmail, requestId, reloadKey]);

  function handleRetry() {
    if (loading) return;
    setReloadKey((key) => key + 1);
  }

  if (!isPending && !userEmail) return null;

  if (isPending || (loading && !request)) {
    return <FormSkeleton label="Loading donation request..." fields={4} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load donation request"
        description={error}
        onRetry={handleRetry}
        retrying={loading}
        action={
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Dashboard
          </Link>
        }
      />
    );
  }

  if (!request) {
    return null;
  }

  const isOwner =
    normalizeEmail(userEmail) === normalizeEmail(request.requesterEmail);

  if (!isOwner) {
    return (
      <ErrorState
        icon={ShieldCheck}
        title="You can only view your own donation requests"
        description="This donation request belongs to a different account."
        action={
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Dashboard
          </Link>
        }
      />
    );
  }

  const hasResponder = Boolean(
    request.responderName?.trim() || request.responderEmail?.trim(),
  );

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-rose-600"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Dashboard
        </Link>

        <Link
          href={`/dashboard/donor/requests/${request._id}/edit`}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
        >
          <Pencil size={15} aria-hidden="true" />
          Edit Request
        </Link>
      </div>

      <section className="mt-5 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gradient-to-br from-rose-50 via-white to-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50">
              <Droplet size={28} className="text-rose-600" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Donation Request Details
              </p>
              <h1 className="mt-1 truncate text-xl font-extrabold text-gray-900 sm:text-2xl">
                {request.recipientName}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-rose-50 px-3.5 py-1.5 text-base font-extrabold text-rose-600">
                {request.bloodGroup}
              </span>
              <StatusBadge status={request.status} />
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <DetailItem icon={UserRound} label="Recipient">
            <p>{request.recipientName}</p>
          </DetailItem>

          <DetailItem icon={MapPin} label="Recipient Location">
            <p>
              {request.recipientDistrict}, {request.recipientUpazila}
            </p>
          </DetailItem>

          <DetailItem icon={Building2} label="Hospital">
            <p>{request.hospitalName}</p>
            <p className="mt-0.5 text-xs font-medium text-gray-500">
              {request.hospitalAddress}
            </p>
          </DetailItem>

          <DetailItem icon={CalendarDays} label="Donation Date & Time">
            <p>{formatDate(request.donationDate)}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Clock size={13} aria-hidden="true" />
              {request.donationTime}
            </p>
          </DetailItem>

          <DetailItem icon={HeartHandshake} label="Donor Information">
            {request.status === "inprogress" ? (
              hasResponder ? (
                <>
                  <p>
                    {request.responderName?.trim() ||
                      request.responderEmail?.trim()}
                  </p>
                  {request.responderEmail?.trim() && (
                    <p className="mt-0.5 break-all text-xs font-medium text-gray-500">
                      {request.responderEmail}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-gray-500">Assigned donor</p>
              )
            ) : (
              <p className="text-gray-500">
                {
                  DONOR_PLACEHOLDERS[
                    request.status as Exclude<
                      DonationRequestStatus,
                      "inprogress"
                    >
                  ]
                }
              </p>
            )}
          </DetailItem>

          <DetailItem icon={UserRound} label="Requester">
            <p>{request.requester}</p>
            <a
              href={`mailto:${request.requesterEmail}`}
              className="mt-0.5 flex items-center gap-1.5 break-all text-xs font-medium text-gray-500 hover:text-rose-600"
            >
              <Mail size={13} aria-hidden="true" />
              {request.requesterEmail}
            </a>
          </DetailItem>
        </div>

        <div className="border-t border-gray-100 p-5 sm:p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            Request Message
          </p>
          <p className="mt-2 whitespace-pre-line rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
            {request.requestMessage?.trim() || "No message provided."}
          </p>
          {request.createdAt && (
            <p className="mt-3 text-xs text-gray-400">
              Request created {formatDateTime(request.createdAt)}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
