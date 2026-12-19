
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Droplet,
  User,
  Mail,
  MapPin,
  Building2,
  CalendarDays,
  Clock,
  Heart,
  MessageSquare,
  Send,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

const bloodGroups = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const districts = [
  "Dhaka",
  "Narayanganj",
  "Gazipur",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
];

const upazilas = [
  "Dhanmondi",
  "Mirpur",
  "Uttara",
  "Savar",
  "Narayanganj Sadar",
  "Sonargaon",
  "Rupganj",
  "Araihazar",
  "Bandar",
];

export default function DonateRequestForm() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [loading, setLoading] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-rose-500 focus:bg-white focus:ring-4 focus:ring-rose-100";

  const iconInputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-rose-500 focus:bg-white focus:ring-4 focus:ring-rose-100";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please login before creating a request.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);

      const donationData = {
        requesterName: session.user.name,
        requesterEmail: session.user.email,
        recipientName: formData.get("recipientName"),
        recipientDistrict: formData.get("recipientDistrict"),
        recipientUpazila: formData.get("recipientUpazila"),
        hospitalName: formData.get("hospitalName"),
        fullAddress: formData.get("fullAddress"),
        bloodGroup: formData.get("bloodGroup"),
        donationDate: formData.get("donationDate"),
        donationTime: formData.get("donationTime"),
        requestMessage: formData.get("requestMessage"),
      };

      const response = await fetch("/api/donation-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(donationData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Request could not be created.");
      }

      toast.success("Blood donation request created successfully!");
      e.currentTarget.reset();
      router.push("/dashboard/my-donation-requests");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  if (sessionLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rose-50">
        <p className="font-medium text-rose-600">Loading...</p>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rose-50 px-4">
        <div className="rounded-2xl bg-white p-8 text-center shadow-lg">
          <h2 className="text-xl font-bold text-gray-900">
            Login Required
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Please login to create a donation request.
          </p>
          <Link
            href="/sign-in"
            className="mt-5 inline-block rounded-xl bg-rose-600 px-6 py-3 font-semibold text-white hover:bg-rose-700"
          >
            Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-rose-50 via-white to-red-50 px-4 py-10">

      <div className="w-full max-w-2xl rounded-3xl border border-rose-100 bg-white p-6 shadow-xl shadow-rose-100/50 sm:p-10">

        {/* Logo */}
        <Link href="/" className="mb-7 flex items-center justify-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-600 shadow-lg shadow-rose-200">
            <Droplet size={30} fill="white" color="white" />
          </div>

          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Life<span className="text-rose-600">Drop</span>
            </h1>
            <p className="text-[10px] font-semibold tracking-[3px] text-gray-400">
              BLOOD NETWORK
            </p>
          </div>
        </Link>

        {/* Heading */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <Heart size={22} fill="currentColor" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900">
            Blood Donation Request
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Fill in the details to request a blood donation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Requester Information */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-800">
              <User size={19} className="text-rose-600" />
              Requester Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Requester Name
                </label>
                <input
                  type="text"
                  value={session.user.name || ""}
                  readOnly
                  className={`${iconInputClass} cursor-not-allowed bg-gray-100`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Requester Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    value={session.user.email || ""}
                    readOnly
                    className={`${iconInputClass} cursor-not-allowed bg-gray-100`}
                  />
                </div>
              </div>

            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* Recipient Information */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-800">
              <Heart size={19} className="text-rose-600" />
              Recipient Information
            </h3>

            <div className="space-y-4">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Recipient Name
                </label>
                <input
                  name="recipientName"
                  type="text"
                  required
                  placeholder="Enter recipient name"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Recipient District
                  </label>
                  <select
                    name="recipientDistrict"
                    required
                    defaultValue=""
                    className={inputClass}
                  >
                    <option value="" disabled>
                      Select district
                    </option>
                    {districts.map((district) => (
                      <option key={district}>{district}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Recipient Upazila
                  </label>
                  <select
                    name="recipientUpazila"
                    required
                    defaultValue=""
                    className={inputClass}
                  >
                    <option value="" disabled>
                      Select upazila
                    </option>
                    {upazilas.map((upazila) => (
                      <option key={upazila}>{upazila}</option>
                    ))}
                  </select>
                </div>

              </div>
            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* Hospital Information */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-800">
              <Building2 size={19} className="text-rose-600" />
              Hospital Information
            </h3>

            <div className="space-y-4">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Hospital Name
                </label>
                <input
                  name="hospitalName"
                  type="text"
                  required
                  placeholder="e.g. Dhaka Medical College Hospital"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <input
                    name="fullAddress"
                    type="text"
                    required
                    placeholder="Enter full hospital address"
                    className={iconInputClass}
                  />
                </div>
              </div>

            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* Donation Information */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-800">
              <Droplet size={19} className="text-rose-600" />
              Donation Information
            </h3>

            <div className="space-y-4">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Blood Group
                </label>
                <div className="relative">
                  <Droplet className="absolute left-3.5 top-3.5 h-4 w-4 text-rose-500" />
                  <select
                    name="bloodGroup"
                    required
                    defaultValue=""
                    className={iconInputClass}
                  >
                    <option value="" disabled>
                      Select blood group
                    </option>
                    {bloodGroups.map((group) => (
                      <option key={group}>{group}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Donation Date
                  </label>
                  <div className="relative">
                    <CalendarDays className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      name="donationDate"
                      type="date"
                      required
                      min={new Date().toISOString().split("T")[0]}
                      className={iconInputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Donation Time
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                    <input
                      name="donationTime"
                      type="time"
                      required
                      className={iconInputClass}
                    />
                  </div>
                </div>

              </div>
            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* Request Message */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <MessageSquare size={17} className="text-rose-600" />
              Request Message
            </label>

            <textarea
              name="requestMessage"
              required
              rows={5}
              placeholder="Explain why you need blood, patient's condition, required blood units, and other important details..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3.5 font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={18} />
            {loading ? "Submitting Request..." : "Submit Donation Request"}
          </button>

        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          Thank you for being part of our life-saving community.
        </p>

      </div>
    </main>
  );
}
