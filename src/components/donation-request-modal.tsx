"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  CalendarDays,
  Clock,
  Droplet,
  HeartHandshake,
  Mail,
  MapPin,
  User,
  X,
} from "lucide-react";
import type { DonationRequest } from "@/lib/api/donation-requests";
import { updateDonationRequestStatus } from "@/lib/action/donation-requests";
import { authClient } from "@/lib/auth/auth-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

type DonationRequestModalProps = {
  request: DonationRequest;
  onClose: () => void;
  onUpdated: () => Promise<void> | void;
};

export default function DonationRequestModal({
  request,
  onClose,
  onUpdated,
}: DonationRequestModalProps) {
  const { data: session } = authClient.useSession();
  const [confirming, setConfirming] = useState(false);
  const [updating, setUpdating] = useState(false);

  const currentUserEmail = session?.user.email?.trim().toLowerCase();
  const isOwnRequest = Boolean(
    currentUserEmail &&
      currentUserEmail === request.requesterEmail.trim().toLowerCase(),
  );

  function closeModal() {
    if (updating) return;
    onClose();
  }

  async function handleConfirm() {
    if (request.status !== "pending") return;

    const user = session?.user;

    if (!user?.email) {
      toast.error("Please sign in to respond to this donation request.");
      setConfirming(false);
      return;
    }

    if (
      user.email.trim().toLowerCase() ===
      request.requesterEmail.trim().toLowerCase()
    ) {
      toast.error("You cannot respond to your own donation request.");
      setConfirming(false);
      return;
    }

    setUpdating(true);

    try {
      await updateDonationRequestStatus(request._id, "inprogress");
      toast.success("Request updated to in progress. Thank you for donating!");
      setConfirming(false);
      onClose();
      await onUpdated();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update request status."
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <>
      {/* Overlay + modal */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        onClick={closeModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="donation-request-title"
      >
        <div
          className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={closeModal}
            disabled={updating}
            aria-label="Close details"
            className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>

          {/* Blood group + status */}
          <div className="flex items-center gap-4 pr-10">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50">
              <Droplet size={28} className="text-rose-600" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Blood Group
              </p>
              <p className="text-2xl font-extrabold text-rose-600">
                {request.bloodGroup}
              </p>
            </div>
            <span className="ml-auto shrink-0">
              <StatusBadge status={request.status} />
            </span>
          </div>

          {/* Recipient + hospital */}
          <h2
            id="donation-request-title"
            className="mt-5 text-xl font-bold text-gray-900"
          >
            {request.recipientName}
          </h2>
          <p className="mt-1 text-sm font-medium text-gray-600">
            {request.hospitalName}
          </p>

          {/* Details */}
          <div className="mt-5 space-y-4 border-t border-gray-100 pt-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-rose-500" />
              <div>
                <p className="font-semibold text-gray-800">
                  {request.recipientUpazila}, {request.recipientDistrict}
                </p>
                <p className="text-gray-500">{request.hospitalAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays
                size={18}
                className="mt-0.5 shrink-0 text-rose-500"
              />
              <div>
                <p className="font-semibold text-gray-800">
                  {new Date(request.donationDate).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <p className="flex items-center gap-1.5 text-gray-500">
                  <Clock size={14} />
                  {request.donationTime}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User size={18} className="mt-0.5 shrink-0 text-rose-500" />
              <div>
                <p className="font-semibold text-gray-800">
                  {request.requester}
                </p>
                <a
                  href={`mailto:${request.requesterEmail}`}
                  className="flex items-center gap-1.5 text-gray-500 hover:text-rose-600"
                >
                  <Mail size={14} />
                  {request.requesterEmail}
                </a>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Request Message
              </p>
              <p className="rounded-xl bg-gray-50 p-4 text-gray-600">
                {request.requestMessage || "No message provided."}
              </p>
            </div>
          </div>

          {/* Respond button */}
          {isOwnRequest ? (
            <div className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-5 py-3.5 text-sm font-bold text-gray-500">
              <User size={18} />
              Your Request
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={request.status !== "pending" || updating}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {updating ? (
                <>
                  <LoadingSpinner size={17} />
                  Updating...
                </>
              ) : (
                <>
                  <HeartHandshake size={18} />
                  I can donate — respond to request
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Confirmation dialog */}
      {confirming && (
        <ConfirmationDialog
          titleId="confirm-response-title"
          title="Confirm your response"
          description={
            <>
              Are you sure you can donate blood to{" "}
              <span className="font-bold text-gray-800">
                {request.recipientName}
              </span>
              ? This request will be marked as in progress.
            </>
          }
          confirmLabel="Yes, I can donate"
          loadingLabel="Updating..."
          icon={HeartHandshake}
          tone="primary"
          loading={updating}
          onCancel={() => setConfirming(false)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
}
