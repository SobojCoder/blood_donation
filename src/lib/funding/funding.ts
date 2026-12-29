const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

// Stripe account settles in USD, so the frontend displays and sends USD too.
export const FUNDING_CURRENCY = "USD";
export const MIN_FUNDING_AMOUNT = 1;
export const MAX_FUNDING_AMOUNT = 1000000;

export type FundingRecord = {
  _id: string;
  donorName: string;
  amount: number;
  currency: string;
  paymentStatus?: FundingPaymentStatus;
  transactionId?: string | null;
  stripeSessionId?: string;
  paidAt?: string | null;
  createdAt?: string | null;
};

export type FundingPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled";

export type FundingStatusData = {
  status: FundingPaymentStatus;
  donorName: string;
  amount: number;
  currency: string;
  paidAt?: string | null;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
};

type DataResponse<T> = ApiResponse & {
  data?: T;
};

export class FundingApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "FundingApiError";
    this.status = status;
  }
}

async function fundingRequest<T extends ApiResponse>(
  path: string,
  init: RequestInit,
  fallbackMessage: string,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
      credentials: "include",
      ...init,
    });
  } catch {
    throw new FundingApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let result: T;

  try {
    result = (await response.json()) as T;
  } catch {
    throw new FundingApiError(
      response.ok ? "Unexpected response from the server." : fallbackMessage,
      response.status,
    );
  }

  if (!response.ok || !result.success) {
    throw new FundingApiError(
      result.message || fallbackMessage,
      response.status,
    );
  }

  return result;
}

export const getAllFundings = async (): Promise<FundingRecord[]> => {
  const result = await fundingRequest<DataResponse<FundingRecord[]>>(
    "/funding",
    { method: "GET" },
    "Failed to load funding records.",
  );

  return result.data ?? [];
};

export const getMyFundings = async (): Promise<FundingRecord[]> => {
  const result = await fundingRequest<DataResponse<FundingRecord[]>>(
    "/funding/my-fundings",
    { method: "GET" },
    "Failed to load your funding history.",
  );

  return result.data ?? [];
};

export const createFundingSession = async (
  amount: number,
): Promise<{ url: string }> => {
  const result = await fundingRequest<
    ApiResponse & { url?: string }
  >(
    "/funding/create-checkout-session",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ amount }),
    },
    "Failed to initialize payment. Please try again.",
  );

  if (!result.url) {
    throw new FundingApiError(
      "Payment provider did not return a checkout link. Please try again.",
      502,
    );
  }

  return { url: result.url };
};

export const getFundingStatus = async (
  sessionId: string,
): Promise<FundingStatusData> => {
  const result = await fundingRequest<DataResponse<FundingStatusData>>(
    `/funding/session/${encodeURIComponent(sessionId)}`,
    { method: "GET" },
    "Unable to verify your payment status.",
  );

  if (!result.data) {
    throw new FundingApiError("Unable to verify your payment status.", 404);
  }

  return result.data;
};

export function formatFundingAmount(
  amount: number,
  currency: string = FUNDING_CURRENCY,
) {
  const normalizedCurrency = (currency || FUNDING_CURRENCY).toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toLocaleString("en-US")}`;
  }
}

export function formatFundingDate(date?: string | null) {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
