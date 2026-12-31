import type {
  DonationRequest,
  DonationRequestStatus,
} from "@/lib/api/donation-requests";

export const DONATION_REQUEST_STATUSES: DonationRequestStatus[] = [
  "pending",
  "inprogress",
  "done",
  "canceled",
];

export type RequestActor = {
  email?: string | null;
  role?: string | null;
};

export function normalizeRequestEmail(email?: string | null) {
  return (email ?? "").trim().toLowerCase();
}

export function isRequestOwner(
  request: DonationRequest,
  email?: string | null,
) {
  const actorEmail = normalizeRequestEmail(email);
  return (
    Boolean(actorEmail) &&
    normalizeRequestEmail(request.requesterEmail) === actorEmail
  );
}

export function isAcceptedDonor(
  request: DonationRequest,
  email?: string | null,
) {
  const actorEmail = normalizeRequestEmail(email);
  return (
    Boolean(actorEmail) &&
    Boolean(request.responderEmail?.trim()) &&
    normalizeRequestEmail(request.responderEmail) === actorEmail
  );
}

/**
 * Mirrors the transition and ownership rules enforced by the Express
 * `updateDonationRequestStatus` service so the UI only offers valid actions.
 */
export function getPermittedNextStatuses(
  request: DonationRequest,
  actor: RequestActor,
): DonationRequestStatus[] {
  const currentStatus = request.status;

  // Admins can move any request to any other valid status.
  if (actor.role === "admin") {
    return DONATION_REQUEST_STATUSES.filter(
      (status) => status !== currentStatus,
    );
  }

  const owner = isRequestOwner(request, actor.email);
  const donor = isAcceptedDonor(request, actor.email);

  if (currentStatus === "pending") {
    // The requester may cancel; any other signed-in user may accept it.
    return owner ? ["canceled"] : ["inprogress"];
  }

  if (currentStatus === "inprogress") {
    const nextStatuses: DonationRequestStatus[] = [];

    if (owner || donor) {
      nextStatuses.push("done");
    }

    if (donor) {
      nextStatuses.push("pending");
    }

    if (owner) {
      nextStatuses.push("canceled");
    }

    return nextStatuses;
  }

  return [];
}

export function getStatusActionLabel(
  currentStatus: DonationRequestStatus,
  nextStatus: DonationRequestStatus,
  labels: Record<DonationRequestStatus, string>,
) {
  if (currentStatus === "inprogress" && nextStatus === "pending") {
    return "Cancel Commitment";
  }

  return labels[nextStatus];
}
