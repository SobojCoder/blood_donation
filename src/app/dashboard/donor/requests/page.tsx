
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/auth-client";
import {
  getDonationRequests,
  type DonationRequest,
} from "@/lib/api/donation-requests";
import { updateDonationRequestStatus } from "@/lib/action/donation-requests";

const STATUS_LABELS = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
} as const;

function statusClass(status: DonationRequest["status"]) {
  if (status === "done") return "bg-emerald-50 text-emerald-700";
  if (status === "inprogress") return "bg-sky-50 text-sky-700";
  if (status === "canceled") return "bg-gray-100 text-gray-500";
  return "bg-amber-50 text-amber-700";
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

export default function MyDonationsPage() {
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user.email;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  
useEffect(() => {
  if (!email) return;

  let active = true;

  getDonationRequests({ requesterEmail: email })
    .then((data) => {
      if (!active) return;
      setRequests(data);
      setError("");
    })
    .catch((error) => {
  console.error("Donation Request Fetch Error:", error);

  if (active) {
    setError(
      error instanceof Error
        ? error.message
        : "Failed to load your donation requests."
    );
  }
})
    .finally(() => {
      if (active) setLoading(false);
    });

  return () => {
    active = false;
  };
}, [email]);

  const handleStatusChange = async (
    id: string,
    status: DonationRequest["status"],
  ) => {
    try {
      setUpdatingId(id);
      setError("");

      const updatedRequest = await updateDonationRequestStatus(id, status);

      setRequests((previous) =>
        previous.map((item) =>
          item._id === id ? updatedRequest : item,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update donation request status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (isPending || (email && loading)) {
    return (
      <p className="py-16 text-center text-sm text-gray-500">
        Loading your donation requests...
      </p>
    );
  }

  if (!email) return null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            My Donation Requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Requests created with {email}
          </p>
        </div>

        <Link
          href="/dashboard/donor/create-donation-request"
          className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
        >
          + Create Request
        </Link>
      </div>

      {error && (
        <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {requests.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
          <p className="font-semibold text-gray-800">
            No donation requests found for your account.
          </p>

          <Link
            href="/dashboard/donor/create-donation-request"
            className="mt-4 inline-block rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
          >
            Create a request
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Recipient</th>
                <th className="px-4 py-3 font-semibold">Blood</th>
                <th className="px-4 py-3 font-semibold">Hospital</th>
                <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 text-gray-600">
              {requests.map((item) => (
                <tr key={item._id}>
                  <td className="px-4 py-4">
                    <p className="font-bold text-gray-900">
                      {item.recipientName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {item.recipientUpazila}, {item.recipientDistrict}
                    </p>
                  </td>

                  <td className="px-4 py-4 font-bold text-rose-600">
                    {item.bloodGroup}
                  </td>

                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-800">
                      {item.hospitalName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {item.hospitalAddress}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <p>{formatDate(item.donationDate)}</p>
                    <p className="text-xs text-gray-400">
                      {item.donationTime}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <select
                      value={item.status}
                      disabled={updatingId === item._id}
                      onChange={(e) =>
                        handleStatusChange(
                          item._id,
                          e.target.value as DonationRequest["status"],
                        )
                      }
                      className={`rounded-lg border-0 px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-wait disabled:opacity-60 ${statusClass(item.status)}`}
                    >
                      {Object.entries(STATUS_LABELS).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ),
                      )}
                    </select>

                    {updatingId === item._id && (
                      <p className="mt-1 text-xs text-gray-400">
                        Updating...
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}




