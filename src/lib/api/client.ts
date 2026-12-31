const DIRECT_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

/**
 * In the browser every API call goes through the same-origin `/api/backend`
 * rewrite (see `next.config.ts`). This keeps the Better Auth session cookie
 * scoped to the site that set it, so it is sent with API requests on deployed
 * environments where the frontend and Express API live on different domains
 * (cookies are not shared across `*.vercel.app` subdomains).
 */
export const API_BASE_URL =
  typeof window === "undefined" ? DIRECT_API_BASE_URL : "/api/backend";

export type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data: T;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isUnauthorizedError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 401;
}

export function isForbiddenError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 403;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

function getStatusMessage(status: number, fallback: string) {
  if (status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  if (status === 403) {
    return "You do not have permission to perform this action.";
  }

  if (status === 404) {
    return "The requested resource was not found.";
  }

  if (status >= 500) {
    return "Something went wrong on the server. Please try again.";
  }

  return fallback;
}

/**
 * Central fetch wrapper for the Express API.
 *
 * Always sends the Better Auth session cookie (`credentials: "include"`) and
 * throws an `ApiError` carrying the HTTP status so callers can handle 401/403
 * responses consistently without logging users out on permission errors.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  fallbackMessage = "Request failed.",
): Promise<T> {
  const url = /^https?:\/\//i.test(path)
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(init.headers);

  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(url, {
      cache: "no-store",
      ...init,
      credentials: "include",
      headers,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    throw new ApiError(
      response.ok
        ? "Unexpected response from the server."
        : getStatusMessage(response.status, fallbackMessage),
      response.status,
    );
  }

  const payload = result as { success?: boolean; message?: string } | null;
  const serverMessage = payload?.message?.trim();

  if (!response.ok || payload?.success === false) {
    const message =
      response.status === 401
        ? "Your session has expired. Please sign in again."
        : response.status === 403
          ? serverMessage ||
            getStatusMessage(response.status, fallbackMessage)
          : serverMessage || getStatusMessage(response.status, fallbackMessage);

    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  fallbackMessage = "Request failed.",
): Promise<T> {
  const result = await apiFetch<ApiResponse<T>>(path, init, fallbackMessage);

  if (!result || !("data" in result)) {
    throw new ApiError(
      "Unexpected response from the server.",
      500,
    );
  }

  return result.data;
}
