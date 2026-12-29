import type { ReactNode } from "react";
import {
  CircleAlert,
  RefreshCw,
  TriangleAlert,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this content right now. Please try again.",
  icon: Icon = CircleAlert,
  onRetry,
  retrying = false,
  retryLabel = "Try again",
  action,
  className,
  children,
}: {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  onRetry?: () => void;
  retrying?: boolean;
  retryLabel?: string;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm sm:p-10",
        className,
      )}
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <Icon size={26} aria-hidden="true" />
      </span>

      <h2 className="mt-4 text-lg font-bold text-gray-900">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
        {description}
      </p>

      {children}

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
        >
          {retrying ? (
            <LoadingSpinner size={15} />
          ) : (
            <RefreshCw size={15} aria-hidden="true" />
          )}
          {retrying ? "Retrying..." : retryLabel}
        </button>
      ) : (
        action && <div className="mt-5 flex justify-center gap-3">{action}</div>
      )}
    </div>
  );
}

export function NetworkError({
  onRetry,
  retrying = false,
  title = "No connection",
  description = "We could not reach the server. Check your internet connection and try again.",
  className,
}: {
  onRetry?: () => void;
  retrying?: boolean;
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <ErrorState
      title={title}
      description={description}
      icon={WifiOff}
      onRetry={onRetry}
      retrying={retrying}
      className={className}
    />
  );
}

export function InlineErrorBanner({
  message,
  onRetry,
  retrying = false,
  className,
}: {
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700",
        className,
      )}
    >
      <span className="flex items-center gap-2">
        <TriangleAlert size={16} className="shrink-0" aria-hidden="true" />
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
        >
          {retrying && <LoadingSpinner size={13} />}
          Try again
        </button>
      )}
    </div>
  );
}

export function isNetworkErrorMessage(message: string) {
  return /failed to fetch|network|load failed|econn|fetch failed/i.test(message);
}
