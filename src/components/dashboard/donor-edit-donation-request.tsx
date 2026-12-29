"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, Check, Pencil, ShieldCheck, X } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  getDonationRequestById,
  type BloodGroup,
  type DonationRequest,
} from "@/lib/api/donation-requests";
import {
  BLOOD_GROUPS,
  updateDonationRequest,
  type UpdateDonationRequest,
} from "@/lib/action/donation-requests";
import { ErrorState } from "@/components/ui/error-state";
import { ErrorMessage, FieldError } from "@/components/ui/messages";
import { FormSkeleton } from "@/components/ui/skeleton";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { cn } from "@/lib/utils";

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

type FieldErrors = Partial<Record<keyof EditFormState, string>>;

const fieldClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-50 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 aria-invalid:border-red-400 aria-invalid:ring-red-100";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

function normalizeEmail(email?: string | null) {
  return (email ?? "").trim().toLowerCase();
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

export default function DonorEditDonationRequest({
  requestId,
}: {
  requestId: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const userEmail = session?.user?.email;

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [form, setForm] = useState<EditFormState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (isPending || !userEmail) return;

    let active = true;

    async function loadRequest() {
      setLoading(true);
      setLoadError("");

      try {
        const data = await getDonationRequestById(requestId);

        if (!active) return;

        setRequest(data);
        setForm(getEditForm(data));
      } catch (fetchError) {
        if (!active) return;

        setLoadError(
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

  function updateField<K extends keyof EditFormState>(
    field: K,
    value: EditFormState[K],
  ) {
    setForm((previous) =>
      previous ? { ...previous, [field]: value } : previous,
    );
    setSubmitError("");
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || !form || !request) return;

    const recipientName = form.recipientName.trim();
    const recipientDistrict = form.recipientDistrict.trim();
    const recipientUpazila = form.recipientUpazila.trim();
    const hospitalName = form.hospitalName.trim();
    const hospitalAddress = form.hospitalAddress.trim();
    const bloodGroup = form.bloodGroup;
    const donationDateValue = form.donationDate;
    const donationTimeValue = form.donationTime;

    const nextFieldErrors: FieldErrors = {};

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
      setSubmitError("Please fix the highlighted fields before saving.");
      return;
    }

    if (!bloodGroup || !donationDateValue || !donationTimeValue) return;

    const payload: UpdateDonationRequest = {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      hospitalAddress,
      bloodGroup,
      donationDate: new Date(donationDateValue).toISOString(),
      donationTime: to12HourTime(donationTimeValue),
      requestMessage: form.requestMessage.trim(),
    };

    setFieldErrors({});
    setSaving(true);
    setSubmitError("");

    try {
      await updateDonationRequest(request._id, payload);
      toast.success("Donation request updated successfully.");
      router.push(`/dashboard/donor/requests/${request._id}`);
      router.refresh();
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : "Failed to update donation request.";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (!isPending && !userEmail) return null;

  if (isPending || (loading && !request)) {
    return <FormSkeleton label="Loading donation request..." fields={8} />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Could not load donation request"
        description={loadError}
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

  if (!request || !form) {
    return null;
  }

  const isOwner =
    normalizeEmail(userEmail) === normalizeEmail(request.requesterEmail);

  if (!isOwner) {
    return (
      <ErrorState
        icon={ShieldCheck}
        title="You can only edit your own donation requests"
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

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/dashboard/donor/requests/${request._id}`}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-rose-600"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to Request Details
      </Link>

      <div className="mb-6">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
          <Pencil size={22} aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
          Edit Donation Request
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Update the details of your request for{" "}
          <span className="font-semibold text-gray-700">
            {request.recipientName}
          </span>
          .
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
        noValidate
      >
        <fieldset
          disabled={saving}
          className="m-0 min-w-0 space-y-6 border-0 p-0"
        >
          <section>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Recipient Information
            </h2>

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
                  onChange={(event) =>
                    updateField("recipientName", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.recipientName)}
                  aria-describedby={
                    fieldErrors.recipientName
                      ? "edit-recipientName-error"
                      : undefined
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
                  onChange={(event) =>
                    updateField(
                      "bloodGroup",
                      event.target.value as BloodGroup | "",
                    )
                  }
                  aria-invalid={Boolean(fieldErrors.bloodGroup)}
                  aria-describedby={
                    fieldErrors.bloodGroup
                      ? "edit-bloodGroup-error"
                      : undefined
                  }
                  className={cn(fieldClass, "cursor-pointer")}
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
                  onChange={(event) =>
                    updateField("recipientDistrict", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.recipientDistrict)}
                  aria-describedby={
                    fieldErrors.recipientDistrict
                      ? "edit-recipientDistrict-error"
                      : undefined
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
                  onChange={(event) =>
                    updateField("recipientUpazila", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.recipientUpazila)}
                  aria-describedby={
                    fieldErrors.recipientUpazila
                      ? "edit-recipientUpazila-error"
                      : undefined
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

          <div className="border-t border-gray-100" />

          <section>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Hospital Information
            </h2>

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
                  onChange={(event) =>
                    updateField("hospitalName", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.hospitalName)}
                  aria-describedby={
                    fieldErrors.hospitalName
                      ? "edit-hospitalName-error"
                      : undefined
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
                  onChange={(event) =>
                    updateField("hospitalAddress", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.hospitalAddress)}
                  aria-describedby={
                    fieldErrors.hospitalAddress
                      ? "edit-hospitalAddress-error"
                      : undefined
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

          <div className="border-t border-gray-100" />

          <section>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Donation Schedule
            </h2>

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
                  onChange={(event) =>
                    updateField("donationDate", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.donationDate)}
                  aria-describedby={
                    fieldErrors.donationDate
                      ? "edit-donationDate-error"
                      : undefined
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
                  onChange={(event) =>
                    updateField("donationTime", event.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.donationTime)}
                  aria-describedby={
                    fieldErrors.donationTime
                      ? "edit-donationTime-error"
                      : undefined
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

          <div className="border-t border-gray-100" />

          <section>
            <label htmlFor="edit-requestMessage" className={labelClass}>
              Request Message
            </label>
            <textarea
              id="edit-requestMessage"
              rows={4}
              value={form.requestMessage}
              onChange={(event) =>
                updateField("requestMessage", event.target.value)
              }
              placeholder="Write additional information about the patient..."
              className={fieldClass}
            />
          </section>
        </fieldset>

        {submitError && <ErrorMessage>{submitError}</ErrorMessage>}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <Link
            href={`/dashboard/donor/requests/${request._id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
          >
            <X size={16} aria-hidden="true" />
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <LoadingSpinner size={16} />
                Updating...
              </>
            ) : (
              <>
                <Check size={16} aria-hidden="true" />
                Update Donation Request
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
