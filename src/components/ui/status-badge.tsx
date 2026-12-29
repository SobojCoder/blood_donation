import type { DonationRequestStatus } from "@/lib/api/donation-requests";
import type { UserStatus } from "@/lib/api/users";
import { cn } from "@/lib/utils";

export type StatusValue = DonationRequestStatus | UserStatus;

export const DONATION_STATUS_LABELS: Record<DonationRequestStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
};

export const DONATION_STATUS_STYLES: Record<DonationRequestStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  inprogress: "bg-sky-50 text-sky-700",
  done: "bg-emerald-50 text-emerald-700",
  canceled: "bg-gray-100 text-gray-500",
};

const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: "Active",
  blocked: "Blocked",
};

const USER_STATUS_STYLES: Record<UserStatus, string> = {
  active: "bg-emerald-50 text-emerald-700",
  blocked: "bg-red-50 text-red-700",
};

const USER_STATUS_DOTS: Record<UserStatus, string> = {
  active: "bg-emerald-500",
  blocked: "bg-red-500",
};

function isUserStatus(status: StatusValue): status is UserStatus {
  return status === "active" || status === "blocked";
}

export function StatusBadge({
  status,
  className,
}: {
  status: StatusValue;
  className?: string;
}) {
  if (isUserStatus(status)) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold",
          USER_STATUS_STYLES[status],
          className,
        )}
      >
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 rounded-full", USER_STATUS_DOTS[status])}
        />
        {USER_STATUS_LABELS[status]}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold",
        DONATION_STATUS_STYLES[status],
        className,
      )}
    >
      {DONATION_STATUS_LABELS[status]}
    </span>
  );
}
