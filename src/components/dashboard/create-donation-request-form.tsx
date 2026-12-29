"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, Droplet } from "lucide-react";
import toast from "react-hot-toast";
import {
  BLOOD_GROUPS,
  createDonationRequest,
  type BloodGroup,
} from "@/lib/action/donation-requests";
import { authClient } from "@/lib/auth/auth-client";
import { FieldError, ErrorMessage } from "@/components/ui/messages";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { FormSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type FormState = {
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

type FieldErrors = Partial<Record<keyof FormState, string>>;

const initialState: FormState = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  hospitalAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

const fieldClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-50 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 aria-invalid:border-red-400 aria-invalid:ring-red-100";

export default function CreateDonationRequestForm() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formData, setFormData] = useState<FormState>(initialState);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    const field = name as keyof FormState;

    setFormData((previous) => ({ ...previous, [field]: value }));
    setSubmitError(null);
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  };

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (!formData.recipientName.trim()) {
      errors.recipientName = "Recipient name is required.";
    }
    if (!formData.bloodGroup) {
      errors.bloodGroup = "Please select a blood group.";
    }
    if (!formData.recipientDistrict.trim()) {
      errors.recipientDistrict = "District is required.";
    }
    if (!formData.recipientUpazila.trim()) {
      errors.recipientUpazila = "Upazila is required.";
    }
    if (!formData.hospitalName.trim()) {
      errors.hospitalName = "Hospital name is required.";
    }
    if (!formData.hospitalAddress.trim()) {
      errors.hospitalAddress = "Hospital address is required.";
    }
    if (!formData.donationDate) {
      errors.donationDate = "Donation date is required.";
    } else if (Number.isNaN(new Date(formData.donationDate).getTime())) {
      errors.donationDate = "Please enter a valid donation date.";
    }
    if (!formData.donationTime) {
      errors.donationTime = "Donation time is required.";
    }

    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    if (!session?.user) {
      setSubmitError("Please sign in to create a donation request.");
      toast.error("Please login first.");
      return;
    }

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("Please fix the highlighted fields before submitting.");
      return;
    }

    if (!formData.bloodGroup) return;

    setFieldErrors({});
    setSubmitError(null);

    try {
      setLoading(true);

      // Convert 24-hour time to 12-hour format
      const [hours, minutes] = formData.donationTime.split(":");
      const time = new Date();
      time.setHours(Number(hours), Number(minutes));

      const donationTime = time.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      await createDonationRequest({
        recipientName: formData.recipientName.trim(),
        recipientDistrict: formData.recipientDistrict.trim(),
        recipientUpazila: formData.recipientUpazila.trim(),
        hospitalName: formData.hospitalName.trim(),
        hospitalAddress: formData.hospitalAddress.trim(),
        bloodGroup: formData.bloodGroup,
        donationDate: new Date(formData.donationDate).toISOString(),
        donationTime,
        requestMessage: formData.requestMessage.trim() || undefined,
      });

      toast.success("Donation request created successfully!");
      router.push("/donation-requests");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to create donation request.";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
        <FormSkeleton label="Loading user information..." fields={6} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/donation-requests"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-rose-600"
        >
          <ArrowLeft size={17} />
          Back to donation requests
        </Link>

        <div className="mb-7">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <Droplet size={25} />
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900">
            Create Donation Request
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Provide the information below to request a blood donation.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
          noValidate
        >
          <fieldset disabled={loading} className="m-0 min-w-0 space-y-6 border-0 p-0">
            {/* Requester Information */}
            <section>
              <h2 className="mb-4 text-lg font-bold text-gray-900">
                Requester Information
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="requesterName"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Requester Name
                  </label>
                  <input
                    id="requesterName"
                    value={session?.user?.name ?? ""}
                    readOnly
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="requesterEmail"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Requester Email
                  </label>
                  <input
                    id="requesterEmail"
                    value={session?.user?.email ?? ""}
                    readOnly
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 outline-none"
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            {/* Recipient Information */}
            <section>
              <h2 className="mb-4 text-lg font-bold text-gray-900">
                Recipient Information
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="recipientName"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Recipient Name
                  </label>
                  <input
                    id="recipientName"
                    name="recipientName"
                    value={formData.recipientName}
                    onChange={handleChange}
                    required
                    placeholder="Enter recipient name"
                    aria-invalid={Boolean(fieldErrors.recipientName)}
                    aria-describedby={
                      fieldErrors.recipientName
                        ? "recipientName-error"
                        : undefined
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="recipientName-error"
                    message={fieldErrors.recipientName}
                  />
                </div>

                <div>
                  <label
                    htmlFor="bloodGroup"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Blood Group
                  </label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    required
                    aria-invalid={Boolean(fieldErrors.bloodGroup)}
                    aria-describedby={
                      fieldErrors.bloodGroup ? "bloodGroup-error" : undefined
                    }
                    className={cn(fieldClass, "cursor-pointer")}
                  >
                    <option value="">Select blood group</option>
                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    id="bloodGroup-error"
                    message={fieldErrors.bloodGroup}
                  />
                </div>

                <div>
                  <label
                    htmlFor="recipientDistrict"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    District
                  </label>
                  <input
                    id="recipientDistrict"
                    name="recipientDistrict"
                    value={formData.recipientDistrict}
                    onChange={handleChange}
                    required
                    placeholder="Enter district"
                    aria-invalid={Boolean(fieldErrors.recipientDistrict)}
                    aria-describedby={
                      fieldErrors.recipientDistrict
                        ? "recipientDistrict-error"
                        : undefined
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="recipientDistrict-error"
                    message={fieldErrors.recipientDistrict}
                  />
                </div>

                <div>
                  <label
                    htmlFor="recipientUpazila"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Upazila
                  </label>
                  <input
                    id="recipientUpazila"
                    name="recipientUpazila"
                    value={formData.recipientUpazila}
                    onChange={handleChange}
                    required
                    placeholder="Enter upazila"
                    aria-invalid={Boolean(fieldErrors.recipientUpazila)}
                    aria-describedby={
                      fieldErrors.recipientUpazila
                        ? "recipientUpazila-error"
                        : undefined
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="recipientUpazila-error"
                    message={fieldErrors.recipientUpazila}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            {/* Hospital Information */}
            <section>
              <h2 className="mb-4 text-lg font-bold text-gray-900">
                Hospital Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="hospitalName"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Hospital Name
                  </label>
                  <input
                    id="hospitalName"
                    name="hospitalName"
                    value={formData.hospitalName}
                    onChange={handleChange}
                    required
                    placeholder="Enter hospital name"
                    aria-invalid={Boolean(fieldErrors.hospitalName)}
                    aria-describedby={
                      fieldErrors.hospitalName
                        ? "hospitalName-error"
                        : undefined
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="hospitalName-error"
                    message={fieldErrors.hospitalName}
                  />
                </div>

                <div>
                  <label
                    htmlFor="hospitalAddress"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Hospital Address
                  </label>
                  <input
                    id="hospitalAddress"
                    name="hospitalAddress"
                    value={formData.hospitalAddress}
                    onChange={handleChange}
                    required
                    placeholder="Enter hospital address"
                    aria-invalid={Boolean(fieldErrors.hospitalAddress)}
                    aria-describedby={
                      fieldErrors.hospitalAddress
                        ? "hospitalAddress-error"
                        : undefined
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="hospitalAddress-error"
                    message={fieldErrors.hospitalAddress}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            {/* Donation Schedule */}
            <section>
              <h2 className="mb-4 text-lg font-bold text-gray-900">
                Donation Schedule
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="donationDate"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Donation Date
                  </label>
                  <input
                    id="donationDate"
                    type="date"
                    name="donationDate"
                    value={formData.donationDate}
                    onChange={handleChange}
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                    aria-invalid={Boolean(fieldErrors.donationDate)}
                    aria-describedby={
                      fieldErrors.donationDate
                        ? "donationDate-error"
                        : undefined
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="donationDate-error"
                    message={fieldErrors.donationDate}
                  />
                </div>

                <div>
                  <label
                    htmlFor="donationTime"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Donation Time
                  </label>
                  <input
                    id="donationTime"
                    type="time"
                    name="donationTime"
                    value={formData.donationTime}
                    onChange={handleChange}
                    required
                    aria-invalid={Boolean(fieldErrors.donationTime)}
                    aria-describedby={
                      fieldErrors.donationTime
                        ? "donationTime-error"
                        : undefined
                    }
                    className={fieldClass}
                  />
                  <FieldError
                    id="donationTime-error"
                    message={fieldErrors.donationTime}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            {/* Request Message */}
            <section>
              <label
                htmlFor="requestMessage"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Request Message
              </label>
              <textarea
                id="requestMessage"
                name="requestMessage"
                value={formData.requestMessage}
                onChange={handleChange}
                rows={4}
                placeholder="Write additional information about the patient..."
                className={fieldClass}
              />
            </section>
          </fieldset>

          {submitError && <ErrorMessage>{submitError}</ErrorMessage>}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !session?.user}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoadingSpinner size={17} />
                Submitting...
              </>
            ) : (
              <>
                <Send size={17} />
                Create Donation Request
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
