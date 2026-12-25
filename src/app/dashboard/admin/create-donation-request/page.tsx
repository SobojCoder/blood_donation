"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, Droplet } from "lucide-react";
import toast from "react-hot-toast";
import { BLOOD_GROUPS, createDonationRequest } from "@/lib/action/donation-requests";
import { authClient } from "@/lib/auth/auth-client";

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    hospitalAddress: "",
    bloodGroup: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please login first.");
      return;
    }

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

      const payload = {
        ...formData,
        requester: session.user.name,
        requesterEmail: session.user.email,
        donationDate: new Date(formData.donationDate).toISOString(),
        donationTime,
      };

      await createDonationRequest(payload);

      toast.success("Donation request created successfully!");

      router.push("/donation-requests");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create donation request."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading user information...
      </div>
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
        >
          {/* Requester Information */}
          <section>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Requester Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Requester Name
                </label>
                <input
                  value={session?.user?.name ?? ""}
                  readOnly
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Requester Email
                </label>
                <input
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Recipient Name
                </label>
                <input
                  name="recipientName"
                  value={formData.recipientName}
                  onChange={handleChange}
                  required
                  placeholder="Enter recipient name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Blood Group
                </label>
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-rose-500"
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  District
                </label>
                <input
                  name="recipientDistrict"
                  value={formData.recipientDistrict}
                  onChange={handleChange}
                  required
                  placeholder="Enter district"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Upazila
                </label>
                <input
                  name="recipientUpazila"
                  value={formData.recipientUpazila}
                  onChange={handleChange}
                  required
                  placeholder="Enter upazila"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Hospital Name
                </label>
                <input
                  name="hospitalName"
                  value={formData.hospitalName}
                  onChange={handleChange}
                  required
                  placeholder="Enter hospital name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Hospital Address
                </label>
                <input
                  name="hospitalAddress"
                  value={formData.hospitalAddress}
                  onChange={handleChange}
                  required
                  placeholder="Enter hospital address"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Donation Date
                </label>
                <input
                  type="date"
                  name="donationDate"
                  value={formData.donationDate}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Donation Time
                </label>
                <input
                  type="time"
                  name="donationTime"
                  value={formData.donationTime}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
                />
              </div>
            </div>
          </section>

          <div className="border-t border-gray-100" />

          {/* Request Message */}
          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Request Message
            </label>
            <textarea
              name="requestMessage"
              value={formData.requestMessage}
              onChange={handleChange}
              rows={4}
              placeholder="Write additional information about the patient..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-500"
            />
          </section>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !session?.user}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={17} />
            {loading ? "Submitting..." : "Create Donation Request"}
          </button>
        </form>
      </div>
    </main>
  );
}