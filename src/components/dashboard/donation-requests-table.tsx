"use client";

import {
  CalendarDays,
  Clock,
  Eye,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";
import type { DonationRequest } from "@/lib/api/donation-requests";

export type DonationRequestStatus = DonationRequest["status"];
export type DonationStatusFilter = "all" | DonationRequestStatus;
export type DonationsTab = "created" | "willDonate";

export const STATUS_LABELS: Record<DonationRequestStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export const STATUS_FILTERS: {
  value: DonationStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export const NEXT_STATUSES: Record<
  DonationRequestStatus,
  DonationRequestStatus[]
> = {
  pending: ["inprogress", "canceled"],
  inprogress: ["done", "pending"],
  done: [],
  canceled: [],
};

function nextStatusLabel(
  currentStatus: DonationRequestStatus,
  nextStatus: DonationRequestStatus,
) {
  if (currentStatus === "inprogress" && nextStatus === "pending") {
    return "Cancel Commitment";
  }

  return STATUS_LABELS[nextStatus];
}

const STATUS_STYLES: Record<DonationRequestStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  inprogress: "bg-sky-50 text-sky-700",
  done: "bg-emerald-50 text-emerald-700",
  canceled: "bg-gray-100 text-gray-500",
};

export function StatusBadge({ status }: { status: DonationRequestStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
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

type DonationRequestsTableProps = {
  requests: DonationRequest[];
  tab: DonationsTab;
  updatingId: string | null;
  onStatusChange: (
    id: string,
    status: DonationRequestStatus,
  ) => void;
};

export default function DonationRequestsTable({
  requests,
  tab,
  updatingId,
  onStatusChange,
}: DonationRequestsTableProps) {
  const isWillDonate = tab === "willDonate";

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table
          className={`w-full ${
            isWillDonate ? "min-w-[1040px]" : "min-w-[900px]"
          } text-left text-sm`}
        >
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Recipient Name</th>
              {isWillDonate && (
                <th className="px-4 py-3 font-semibold">Requester Name</th>
              )}
              <th className="px-4 py-3 font-semibold">Blood Group</th>
              <th className="px-4 py-3 font-semibold">Hospital</th>
              <th className="px-4 py-3 font-semibold">
                Donation Date &amp; Time
              </th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 text-gray-600">
            {requests.map((item) => {
              const nextStatuses = NEXT_STATUSES[item.status];
              const isUpdating = updatingId === item._id;

              return (
                <tr
                  key={item._id}
                  className="align-top transition hover:bg-gray-50/70"
                >
                  <td className="px-4 py-4">
                    <p className="font-bold text-gray-900">
                      {item.recipientName}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {item.recipientUpazila}, {item.recipientDistrict}
                    </p>
                  </td>

                  {isWillDonate && (
                    <td className="px-4 py-4">
                      <p className="flex items-center gap-1.5 font-semibold text-gray-800">
                        <UserRound
                          size={14}
                          className="shrink-0 text-gray-400"
                        />
                        {item.requester}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {item.requesterEmail}
                      </p>
                    </td>
                  )}

                  <td className="px-4 py-4">
                    <span className="inline-flex min-w-12 items-center justify-center rounded-full bg-rose-50 px-3 py-1 font-bold text-rose-600">
                      {item.bloodGroup}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-800">
                      {item.hospitalName}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {item.hospitalAddress}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <p className="flex items-center gap-1.5 font-medium text-gray-700">
                      <CalendarDays
                        size={14}
                        className="shrink-0 text-gray-400"
                      />
                      {formatDate(item.donationDate)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-400">
                      <Clock size={13} className="shrink-0" />
                      {item.donationTime}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    {isWillDonate && nextStatuses.length > 0 ? (
                      <div>
                        <select
                          value={item.status}
                          disabled={isUpdating}
                          onChange={(event) =>
                            onStatusChange(
                              item._id,
                              event.target.value as DonationRequestStatus,
                            )
                          }
                          aria-label={`Update status for ${item.recipientName}`}
                          className={`cursor-pointer rounded-lg border-0 px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-wait disabled:opacity-60 ${
                            STATUS_STYLES[item.status]
                          }`}
                        >
                          <option value={item.status}>
                            {STATUS_LABELS[item.status]}
                          </option>
                          {nextStatuses.map((nextStatus) => (
                            <option key={nextStatus} value={nextStatus}>
                              {nextStatusLabel(item.status, nextStatus)}
                            </option>
                          ))}
                        </select>

                        {isUpdating && (
                          <p className="mt-1 text-xs font-medium text-gray-400">
                            Updating...
                          </p>
                        )}
                      </div>
                    ) : (
                      <StatusBadge status={item.status} />
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="View"
                        aria-label={`View request for ${item.recipientName}`}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        title="Edit"
                        aria-label={`Edit request for ${item.recipientName}`}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        aria-label={`Delete request for ${item.recipientName}`}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
