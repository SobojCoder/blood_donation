"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  Eye,
  HeartHandshake,
  Inbox,
  Mail,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getDonationRequestById,
  getDonationRequests,
  type BloodGroup,
  type DonationRequest,
  type DonationRequestStatus,
} from "@/lib/api/donation-requests";
import {
  BLOOD_GROUPS,
  deleteDonationRequest,
  updateDonationRequest,
  updateDonationRequestStatus,
  type UpdateDonationRequest,
} from "@/lib/action/donation-requests";
import {
  DONATION_REQUEST_STATUSES,
  getPermittedNextStatuses,
  getStatusActionLabel,
  isRequestOwner as isOwnRequest,
} from "@/lib/donation-request-permissions";
import {
  DONATION_STATUS_LABELS as STATUS_LABELS,
  DONATION_STATUS_STYLES as STATUS_SELECT_STYLES,
  StatusBadge,
} from "@/components/ui/status-badge";
import { TableSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState, InlineErrorBanner } from "@/components/ui/error-state";
import { ErrorMessage, FieldError } from "@/components/ui/messages";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

const PAGE_SIZE = 8;

const STATUSES = DONATION_REQUEST_STATUSES;

const fieldClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-50 disabled:cursor-not-allowed disabled:bg-gray-50 aria-invalid:border-red-400 aria-invalid:ring-red-100";

const labelClass = "mb-1.5 block text-sm font-semibold text-gray-700";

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

function formatDateTime(value: string) {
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

function toDateInputValue(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

function toTimeInputValue(value: string) {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*([ap]m)?$/i);

  if (!match) return "";

  let hours = Number(match[1]);
  const minutes = match[2];
  const period = match[3]?.toLowerCase();

  if (period === "pm" && hours < 12) hours += 12;
  if (period === "am" && hours === 12) hours = 0;

  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

function to12HourTime(value: string) {
  const [hours, minutes] = value.split(":");
  const time = new Date();
  time.setHours(Number(hours), Number(minutes));

  return time.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/* ------------------------------ Edit modal ------------------------------ */

type EditFormState = {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  hospitalAddress: string;
  bloodGroup: BloodGroup | "";
  donationDate: string;
  donationTime: string;
  requestMessage: string;
};

function getEditForm(request: DonationRequest): EditFormState {
  return {
    recipientName: request.recipientName,
    recipientDistrict: request.recipientDistrict,
    recipientUpazila: request.recipientUpazila,
    hospitalName: request.hospitalName,
    hospitalAddress: request.hospitalAddress,
    bloodGroup: request.bloodGroup,
    donationDate: toDateInputValue(request.donationDate),
    donationTime: toTimeInputValue(request.donationTime),
    requestMessage: request.requestMessage ?? "",
  };
}

type EditFieldErrors = Partial<Record<keyof EditFormState, string>>;

function EditRequestModal({
  request,
  onClose,
  onUpdated,
}: {
  request: DonationRequest;
  onClose: () => void;
  onUpdated: (updated: DonationRequest) => void;
}) {
  const [form, setForm] = useState<EditFormState>(() => getEditForm(request));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<EditFieldErrors>({});

  function updateField<K extends keyof EditFormState>(
    field: K,
    value: EditFormState[K],
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  }

  function closeModal() {
    if (saving) return;
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const recipientName = form.recipientName.trim();
    const recipientDistrict = form.recipientDistrict.trim();
    const recipientUpazila = form.recipientUpazila.trim();
    const hospitalName = form.hospitalName.trim();
    const hospitalAddress = form.hospitalAddress.trim();
    const bloodGroup = form.bloodGroup;
    const donationDateValue = form.donationDate;
    const donationTimeValue = form.donationTime;

    const nextFieldErrors: EditFieldErrors = {};

    if (!recipientName) {
      nextFieldErrors.recipientName = "Recipient name is required.";
    }
    if (!bloodGroup) {
      nextFieldErrors.bloodGroup = "Please select a blood group.";
    }
    if (!recipientDistrict) {
      nextFieldErrors.recipientDistrict = "District is required.";
    }
    if (!recipientUpazila) {
      nextFieldErrors.recipientUpazila = "Upazila is required.";
    }
    if (!hospitalName) {
      nextFieldErrors.hospitalName = "Hospital name is required.";
    }
    if (!hospitalAddress) {
      nextFieldErrors.hospitalAddress = "Hospital address is required.";
    }
    if (!donationDateValue) {
      nextFieldErrors.donationDate = "Donation date is required.";
    } else if (Number.isNaN(new Date(donationDateValue).getTime())) {
      nextFieldErrors.donationDate = "Please enter a valid donation date.";
    }
    if (!donationTimeValue) {
      nextFieldErrors.donationTime = "Donation time is required.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError("Please fix the highlighted fields before saving.");
      return;
    }

    if (!bloodGroup || !donationDateValue || !donationTimeValue) return;

    const donationDate = new Date(donationDateValue);

    const payload: UpdateDonationRequest = {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      hospitalAddress,
      bloodGroup,
      donationDate: donationDate.toISOString(),
      donationTime: to12HourTime(donationTimeValue),
      requestMessage: form.requestMessage.trim(),
    };

    setFieldErrors({});
    setSaving(true);
    setError("");

    try {
      const updated = await updateDonationRequest(request._id, payload);
      toast.success("Donation request updated successfully.");
      onUpdated(updated);
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : "Failed to update donation request.";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={closeModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-request-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeModal}
          disabled={saving}
          aria-label="Close edit form"
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
        >
          <X size={20} />
        </button>

        <div className="pr-10">
          <h2
            id="edit-request-title"
            className="text-xl font-extrabold text-gray-900"
          >
            Edit Donation Request
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update the details of your request for{" "}
            <span className="font-semibold text-gray-700">
              {request.recipientName}
            </span>
            .
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          <fieldset
            disabled={saving}
            className="m-0 min-w-0 space-y-6 border-0 p-0"
          >
            {/* Recipient */}
            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">
                Recipient Information
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-recipientName" className={labelClass}>
                    Recipient Name
                  </label>
                  <input
                    id="edit-recipientName"
                    type="text"
                    required
                    value={form.recipientName}
                    aria-invalid={Boolean(fieldErrors.recipientName)}
                    aria-describedby={
                      fieldErrors.recipientName
                        ? "edit-recipientName-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField("recipientName", event.target.value)
                    }
                    placeholder="Enter recipient name"
                    className={fieldClass}
                  />
                  <FieldError
                    id="edit-recipientName-error"
                    message={fieldErrors.recipientName}
                  />
                </div>

                <div>
                  <label htmlFor="edit-bloodGroup" className={labelClass}>
                    Blood Group
                  </label>
                  <select
                    id="edit-bloodGroup"
                    required
                    value={form.bloodGroup}
                    aria-invalid={Boolean(fieldErrors.bloodGroup)}
                    aria-describedby={
                      fieldErrors.bloodGroup
                        ? "edit-bloodGroup-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField(
                        "bloodGroup",
                        event.target.value as BloodGroup | "",
                      )
                    }
                    className={`${fieldClass} cursor-pointer`}
                  >
                    <option value="" disabled>
                      Select blood group
                    </option>
                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    id="edit-bloodGroup-error"
                    message={fieldErrors.bloodGroup}
                  />
                </div>

                <div>
                  <label htmlFor="edit-recipientDistrict" className={labelClass}>
                    District
                  </label>
                  <input
                    id="edit-recipientDistrict"
                    type="text"
                    required
                    value={form.recipientDistrict}
                    aria-invalid={Boolean(fieldErrors.recipientDistrict)}
                    aria-describedby={
                      fieldErrors.recipientDistrict
                        ? "edit-recipientDistrict-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField("recipientDistrict", event.target.value)
                    }
                    placeholder="Enter district"
                    className={fieldClass}
                  />
                  <FieldError
                    id="edit-recipientDistrict-error"
                    message={fieldErrors.recipientDistrict}
                  />
                </div>

                <div>
                  <label htmlFor="edit-recipientUpazila" className={labelClass}>
                    Upazila
                  </label>
                  <input
                    id="edit-recipientUpazila"
                    type="text"
                    required
                    value={form.recipientUpazila}
                    aria-invalid={Boolean(fieldErrors.recipientUpazila)}
                    aria-describedby={
                      fieldErrors.recipientUpazila
                        ? "edit-recipientUpazila-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField("recipientUpazila", event.target.value)
                    }
                    placeholder="Enter upazila"
                    className={fieldClass}
                  />
                  <FieldError
                    id="edit-recipientUpazila-error"
                    message={fieldErrors.recipientUpazila}
                  />
                </div>
              </div>
            </section>

            {/* Hospital */}
            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">
                Hospital Information
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-hospitalName" className={labelClass}>
                    Hospital Name
                  </label>
                  <input
                    id="edit-hospitalName"
                    type="text"
                    required
                    value={form.hospitalName}
                    aria-invalid={Boolean(fieldErrors.hospitalName)}
                    aria-describedby={
                      fieldErrors.hospitalName
                        ? "edit-hospitalName-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField("hospitalName", event.target.value)
                    }
                    placeholder="Enter hospital name"
                    className={fieldClass}
                  />
                  <FieldError
                    id="edit-hospitalName-error"
                    message={fieldErrors.hospitalName}
                  />
                </div>

                <div>
                  <label htmlFor="edit-hospitalAddress" className={labelClass}>
                    Hospital Address
                  </label>
                  <input
                    id="edit-hospitalAddress"
                    type="text"
                    required
                    value={form.hospitalAddress}
                    aria-invalid={Boolean(fieldErrors.hospitalAddress)}
                    aria-describedby={
                      fieldErrors.hospitalAddress
                        ? "edit-hospitalAddress-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField("hospitalAddress", event.target.value)
                    }
                    placeholder="Enter hospital address"
                    className={fieldClass}
                  />
                  <FieldError
                    id="edit-hospitalAddress-error"
                    message={fieldErrors.hospitalAddress}
                  />
                </div>
              </div>
            </section>

            {/* Schedule */}
            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">
                Donation Schedule
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-donationDate" className={labelClass}>
                    Donation Date
                  </label>
                  <input
                    id="edit-donationDate"
                    type="date"
                    required
                    value={form.donationDate}
                    aria-invalid={Boolean(fieldErrors.donationDate)}
                    aria-describedby={
                      fieldErrors.donationDate
                        ? "edit-donationDate-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField("donationDate", event.target.value)
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="edit-donationDate-error"
                    message={fieldErrors.donationDate}
                  />
                </div>

                <div>
                  <label htmlFor="edit-donationTime" className={labelClass}>
                    Donation Time
                  </label>
                  <input
                    id="edit-donationTime"
                    type="time"
                    required
                    value={form.donationTime}
                    aria-invalid={Boolean(fieldErrors.donationTime)}
                    aria-describedby={
                      fieldErrors.donationTime
                        ? "edit-donationTime-error"
                        : undefined
                    }
                    onChange={(event) =>
                      updateField("donationTime", event.target.value)
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="edit-donationTime-error"
                    message={fieldErrors.donationTime}
                  />
                </div>
              </div>
            </section>

            {/* Message */}
            <section>
              <label htmlFor="edit-requestMessage" className={labelClass}>
                Request Message
              </label>
              <textarea
                id="edit-requestMessage"
                rows={3}
                value={form.requestMessage}
                onChange={(event) =>
                  updateField("requestMessage", event.target.value)
                }
                placeholder="Write additional information about the patient..."
                className={fieldClass}
              />
            </section>
          </fieldset>

          {error && <ErrorMessage>{error}</ErrorMessage>}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
            >
              <X size={16} />
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoadingSpinner size={16} />
                  Saving...
                </>
              ) : (
                <>
                  <Check size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------ View modal ------------------------------ */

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
        <Icon size={17} />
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

function ViewRequestModal({
  request,
  isOwner,
  permittedNextStatuses,
  refreshing,
  updatingStatus,
  onClose,
  onEdit,
  onStatusChange,
}: {
  request: DonationRequest;
  isOwner: boolean;
  permittedNextStatuses: DonationRequestStatus[];
  refreshing: boolean;
  updatingStatus: boolean;
  onClose: () => void;
  onEdit: () => void;
  onStatusChange: (status: DonationRequestStatus) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-request-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex flex-wrap items-center gap-4 pr-10">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50">
            <Droplet size={28} className="text-rose-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Donation Request Details
            </p>
            <h2
              id="view-request-title"
              className="truncate text-xl font-extrabold text-gray-900"
            >
              {request.recipientName}
            </h2>
          </div>
          <span className="rounded-full bg-rose-50 px-3.5 py-1.5 text-base font-extrabold text-rose-600">
            {request.bloodGroup}
          </span>
        </div>

        {refreshing && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-gray-400">
            <LoadingSpinner size={13} />
            Refreshing latest details...
          </p>
        )}

        {/* Status */}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-gray-50 p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Current Status
            </p>
            <div className="mt-2">
              <StatusBadge status={request.status} />
            </div>
          </div>

          <div>
            <label
              htmlFor="view-status"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-gray-400"
            >
              Update Status
            </label>
            {permittedNextStatuses.length > 0 ? (
              <select
                id="view-status"
                value={request.status}
                disabled={updatingStatus}
                onChange={(event) =>
                  onStatusChange(event.target.value as DonationRequestStatus)
                }
                className={`cursor-pointer rounded-xl border-0 px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-wait disabled:opacity-60 ${
                  STATUS_SELECT_STYLES[request.status]
                }`}
              >
                <option value={request.status}>
                  {STATUS_LABELS[request.status]}
                </option>
                {permittedNextStatuses.map((status) => (
                  <option key={status} value={status}>
                    {getStatusActionLabel(
                      request.status,
                      status,
                      STATUS_LABELS,
                    )}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs font-medium text-gray-500">
                No status changes permitted for your account on this request.
              </p>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <DetailItem icon={UserRound} label="Requester">
            <p>{request.requester}</p>
            <a
              href={`mailto:${request.requesterEmail}`}
              className="mt-0.5 flex items-center gap-1.5 break-all text-xs font-medium text-gray-500 hover:text-rose-600"
            >
              <Mail size={13} className="shrink-0" />
              {request.requesterEmail}
            </a>
          </DetailItem>

          <DetailItem icon={UserRound} label="Recipient">
            <p>{request.recipientName}</p>
            <p className="mt-0.5 text-xs font-medium text-gray-500">
              {request.recipientUpazila}, {request.recipientDistrict}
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
              <Clock size={13} />
              {request.donationTime}
            </p>
          </DetailItem>

          <DetailItem icon={HeartHandshake} label="Responder">
            {request.responderName || request.responderEmail ? (
              <>
                <p>{request.responderName || request.responderEmail}</p>
                {request.responderName && request.responderEmail && (
                  <p className="mt-0.5 break-all text-xs font-medium text-gray-500">
                    {request.responderEmail}
                  </p>
                )}
              </>
            ) : (
              <p className="text-gray-500">Not assigned yet</p>
            )}
          </DetailItem>

          {request.createdAt && (
            <DetailItem icon={Clock} label="Request Created">
              <p>{formatDateTime(request.createdAt)}</p>
            </DetailItem>
          )}
        </div>

        {/* Message */}
        <div className="mt-6">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            Request Message
          </p>
          <p className="mt-1.5 whitespace-pre-line rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
            {request.requestMessage?.trim() || "No message provided."}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
          >
            Close
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700"
            >
              <Pencil size={15} />
              Edit Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* --------------------------- Main admin table --------------------------- */

export default function AdminDonationRequestsTable({
  adminEmail,
  viewerRole,
  canDelete = true,
}: {
  adminEmail: string;
  viewerRole: "admin" | "volunteer";
  canDelete?: boolean;
}) {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | "">("");
  const [statusFilter, setStatusFilter] = useState<
    DonationRequestStatus | ""
  >("");
  const [page, setPage] = useState(1);

  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(
    null,
  );

  const [viewId, setViewId] = useState<string | null>(null);
  const [viewRefreshing, setViewRefreshing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Load all donation requests (re-runs when the admin clicks Refresh/Retry).
  useEffect(() => {
    let active = true;

    getDonationRequests()
      .then((data) => {
        if (!active) return;
        setRequests(data);
        setError("");
      })
      .catch((fetchError) => {
        if (!active) return;
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load donation requests.",
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        setRefreshing(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRefresh() {
    if (loading || refreshing) return;
    if (requests.length === 0) setLoading(true);
    setRefreshing(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  /* ----------------------------- Filtering ----------------------------- */

  const search = searchTerm.trim().toLowerCase();

  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      !search ||
      [
        request.requester,
        request.requesterEmail,
        request.recipientName,
        request.hospitalName,
      ].some((value) => value?.toLowerCase().includes(search));

    const matchesBloodGroup =
      !bloodGroup || request.bloodGroup === bloodGroup;

    const matchesStatus = !statusFilter || request.status === statusFilter;

    return matchesSearch && matchesBloodGroup && matchesStatus;
  });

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
  const hasActiveFilters = Boolean(
    searchTerm.trim() || bloodGroup || statusFilter,
  );

  const viewRequest = viewId
    ? (requests.find((request) => request._id === viewId) ?? null)
    : null;
  const editRequest = editId
    ? (requests.find((request) => request._id === editId) ?? null)
    : null;
  const deleteRequest = deleteId
    ? (requests.find((request) => request._id === deleteId) ?? null)
    : null;

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(event.target.value);
    setPage(1);
  }

  function handleBloodGroupChange(event: ChangeEvent<HTMLSelectElement>) {
    setBloodGroup(event.target.value as BloodGroup | "");
    setPage(1);
  }

  function handleStatusFilterChange(event: ChangeEvent<HTMLSelectElement>) {
    setStatusFilter(event.target.value as DonationRequestStatus | "");
    setPage(1);
  }

  function handleResetFilters() {
    setSearchTerm("");
    setBloodGroup("");
    setStatusFilter("");
    setPage(1);
  }

  /* ------------------------------ Actions ------------------------------ */

  async function handleStatusChange(
    id: string,
    status: DonationRequestStatus,
  ) {
    const currentRequest = requests.find((request) => request._id === id);

    if (!currentRequest || currentRequest.status === status) return;

    const permittedStatuses = getPermittedNextStatuses(currentRequest, {
      email: adminEmail,
      role: viewerRole,
    });

    if (!permittedStatuses.includes(status)) {
      toast.error("This status change is not allowed for your account.");
      return;
    }

    setUpdatingStatusId(id);

    try {
      const updated = await updateDonationRequestStatus(id, status);
      setRequests((previous) =>
        previous.map((request) =>
          request._id === id ? updated : request,
        ),
      );
      toast.success(`Status updated to ${STATUS_LABELS[status]}.`);
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update donation request status.",
      );
    } finally {
      setUpdatingStatusId(null);
    }
  }

  async function handleView(request: DonationRequest) {
    // Show the row data right away, then refresh the latest details.
    setViewId(request._id);
    setViewRefreshing(true);

    try {
      const latest = await getDonationRequestById(request._id);
      setRequests((previous) =>
        previous.map((item) => (item._id === latest._id ? latest : item)),
      );
    } catch (fetchError) {
      toast.error(
        fetchError instanceof Error
          ? fetchError.message
          : "Failed to load the latest request details.",
      );
    } finally {
      setViewRefreshing(false);
    }
  }

  function handleEdit(request: DonationRequest) {
    if (!isOwnRequest(request, adminEmail)) {
      toast.error("You can only edit your own donation requests.");
      return;
    }

    setViewId(null);
    setEditId(request._id);
  }

  function handleRequestUpdated(updated: DonationRequest) {
    setRequests((previous) =>
      previous.map((request) =>
        request._id === updated._id ? updated : request,
      ),
    );
    setEditId(null);
  }

  async function handleDelete() {
    if (!canDelete || !deleteRequest || deleting) return;

    setDeleting(true);

    try {
      await deleteDonationRequest(deleteRequest._id);
      setRequests((previous) =>
        previous.filter((request) => request._id !== deleteRequest._id),
      );
      if (viewId === deleteRequest._id) setViewId(null);
      if (editId === deleteRequest._id) setEditId(null);
      setDeleteId(null);
      toast.success("Donation request permanently deleted.");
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

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Donation Requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {canDelete
              ? "Manage all users' donation requests. View details, update statuses, edit your own requests, and delete requests permanently."
              : "View donation requests, check details, and update statuses where permitted."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading || refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Search + Filters */}
      <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_190px_190px_auto]">
          {/* Search */}
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search requester, email, recipient, hospital..."
              aria-label="Search donation requests"
              className={`${fieldClass} pl-10 pr-10`}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Blood group filter */}
          <div>
            <label htmlFor="admin-blood-filter" className="sr-only">
              Filter by blood group
            </label>
            <select
              id="admin-blood-filter"
              value={bloodGroup}
              onChange={handleBloodGroupChange}
              className={`${fieldClass} cursor-pointer`}
            >
              <option value="">All Blood Groups</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div>
            <label htmlFor="admin-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="admin-status-filter"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className={`${fieldClass} cursor-pointer`}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          {/* Reset */}
          <button
            type="button"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={15} />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Error banner when old data is still on screen */}
      {error && requests.length > 0 && (
        <InlineErrorBanner
          className="mt-5"
          message={error}
          onRetry={handleRefresh}
          retrying={refreshing}
        />
      )}

      {/* Content */}
      <div className="mt-5">
        {loading ? (
          <TableSkeleton rows={6} label="Loading donation requests..." />
        ) : error && requests.length === 0 ? (
          <ErrorState
            title="Could not load donation requests"
            description={error}
            onRetry={handleRefresh}
            retrying={refreshing}
          />
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            icon={hasActiveFilters ? SearchX : Inbox}
            title={
              hasActiveFilters
                ? "No donation requests match your filters"
                : "No donation requests found"
            }
            description={
              hasActiveFilters
                ? "Try a different search term or reset the filters to see all requests."
                : "When users create donation requests, they will appear here for you to manage."
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
                >
                  <RotateCcw size={15} />
                  Reset Filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1080px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Requester</th>
                    <th className="px-4 py-3.5 font-semibold">
                      Recipient Name
                    </th>
                    <th className="px-4 py-3.5 font-semibold">Blood Group</th>
                    <th className="px-4 py-3.5 font-semibold">Hospital</th>
                    <th className="px-4 py-3.5 font-semibold">
                      Donation Date
                    </th>
                    <th className="px-4 py-3.5 font-semibold">
                      Donation Time
                    </th>
                    <th className="px-4 py-3.5 font-semibold">Status</th>
                    <th className="px-4 py-3.5 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {visibleRequests.map((request) => {
                    const ownRequest = isOwnRequest(request, adminEmail);
                    const updating = updatingStatusId === request._id;
                    const permittedNextStatuses = getPermittedNextStatuses(
                      request,
                      { email: adminEmail, role: viewerRole },
                    );

                    return (
                      <tr
                        key={request._id}
                        className="align-top transition hover:bg-gray-50/70"
                      >
                        {/* Requester */}
                        <td className="px-4 py-4">
                          <p className="flex items-center gap-1.5 font-bold text-gray-900">
                            <UserRound
                              size={14}
                              className="shrink-0 text-gray-400"
                            />
                            {request.requester}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-xs text-gray-400">
                            <Mail size={12} className="shrink-0" />
                            {request.requesterEmail}
                          </p>
                          {ownRequest && (
                            <span className="mt-1.5 inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-600">
                              Your request
                            </span>
                          )}
                        </td>

                        {/* Recipient */}
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-800">
                            {request.recipientName}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-400">
                            {request.recipientUpazila},{" "}
                            {request.recipientDistrict}
                          </p>
                        </td>

                        {/* Blood group */}
                        <td className="px-4 py-4">
                          <span className="inline-flex min-w-12 items-center justify-center rounded-full bg-rose-50 px-3 py-1 font-bold text-rose-600">
                            {request.bloodGroup}
                          </span>
                        </td>

                        {/* Hospital */}
                        <td className="px-4 py-4">
                          <p
                            className="max-w-52 font-medium text-gray-800"
                            title={request.hospitalName}
                          >
                            {request.hospitalName}
                          </p>
                          <p
                            className="mt-0.5 max-w-52 truncate text-xs text-gray-400"
                            title={request.hospitalAddress}
                          >
                            {request.hospitalAddress}
                          </p>
                        </td>

                        {/* Donation date */}
                        <td className="whitespace-nowrap px-4 py-4">
                          <p className="flex items-center gap-1.5 font-medium text-gray-700">
                            <CalendarDays
                              size={14}
                              className="shrink-0 text-gray-400"
                            />
                            {formatDate(request.donationDate)}
                          </p>
                        </td>

                        {/* Donation time */}
                        <td className="whitespace-nowrap px-4 py-4">
                          <p className="flex items-center gap-1.5 font-medium text-gray-700">
                            <Clock
                              size={14}
                              className="shrink-0 text-gray-400"
                            />
                            {request.donationTime}
                          </p>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4">
                          <div>
                            {permittedNextStatuses.length > 0 ? (
                              <select
                                value={request.status}
                                disabled={updating}
                                onChange={(event) =>
                                  handleStatusChange(
                                    request._id,
                                    event.target
                                      .value as DonationRequestStatus,
                                  )
                                }
                                aria-label={`Update status for ${request.recipientName}'s request`}
                                className={`cursor-pointer rounded-xl border-0 px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-wait disabled:opacity-60 ${
                                  STATUS_SELECT_STYLES[request.status]
                                }`}
                              >
                                <option value={request.status}>
                                  {STATUS_LABELS[request.status]}
                                </option>
                                {permittedNextStatuses.map((status) => (
                                  <option key={status} value={status}>
                                    {getStatusActionLabel(
                                      request.status,
                                      status,
                                      STATUS_LABELS,
                                    )}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <StatusBadge status={request.status} />
                            )}

                            {updating && (
                              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-gray-400">
                                <LoadingSpinner size={11} />
                                Updating...
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleView(request)}
                              title="View details"
                              aria-label={`View donation request for ${request.recipientName}`}
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Eye size={16} />
                            </button>

                            <span
                              className="inline-flex"
                              title={
                                ownRequest
                                  ? "Edit request"
                                  : "You can only edit requests you created"
                              }
                            >
                              <button
                                type="button"
                                onClick={() => handleEdit(request)}
                                disabled={!ownRequest}
                                aria-label={
                                  ownRequest
                                    ? `Edit donation request for ${request.recipientName}`
                                    : `Editing is disabled because you did not create the request for ${request.recipientName}`
                                }
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                              >
                                <Pencil size={16} />
                              </button>
                            </span>

                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteId(request._id)}
                                title="Delete permanently"
                                aria-label={`Delete donation request for ${request.recipientName}`}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:px-6">
              <p className="text-xs font-medium text-gray-500">
                Showing{" "}
                <span className="font-bold text-gray-700">
                  {startIndex + 1}–{startIndex + visibleRequests.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-gray-700">
                  {filteredRequests.length}
                </span>{" "}
                request{filteredRequests.length === 1 ? "" : "s"}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <span className="px-1 text-xs font-bold text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage >= totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* View modal */}
      {viewRequest && (
        <ViewRequestModal
          request={viewRequest}
          isOwner={isOwnRequest(viewRequest, adminEmail)}
          permittedNextStatuses={getPermittedNextStatuses(viewRequest, {
            email: adminEmail,
            role: viewerRole,
          })}
          refreshing={viewRefreshing}
          updatingStatus={updatingStatusId === viewRequest._id}
          onClose={() => setViewId(null)}
          onEdit={() => handleEdit(viewRequest)}
          onStatusChange={(status) =>
            handleStatusChange(viewRequest._id, status)
          }
        />
      )}

      {/* Edit modal */}
      {editRequest && isOwnRequest(editRequest, adminEmail) && (
        <EditRequestModal
          key={editRequest._id}
          request={editRequest}
          onClose={() => setEditId(null)}
          onUpdated={handleRequestUpdated}
        />
      )}

      {/* Delete confirmation */}
      {canDelete && deleteRequest && (
        <ConfirmationDialog
          titleId="delete-request-title"
          title="Delete Donation Request?"
          description={
            <>
              Are you sure you want to permanently delete the donation request
              for{" "}
              <span className="font-bold text-gray-800">
                {deleteRequest.recipientName}
              </span>{" "}
              requested by{" "}
              <span className="font-bold text-gray-800">
                {deleteRequest.requester}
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
            if (!deleting) setDeleteId(null);
          }}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
