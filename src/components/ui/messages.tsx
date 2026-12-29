import type { ReactNode } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export function SuccessMessage({
  children,
  onDismiss,
  className,
}: {
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800",
        className,
      )}
    >
      <CheckCircle2
        size={17}
        className="mt-0.5 shrink-0 text-emerald-600"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 rounded-md p-0.5 text-emerald-600 transition hover:bg-emerald-100"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export function ErrorMessage({
  children,
  title,
  onRetry,
  retrying = false,
  onDismiss,
  className,
}: {
  children?: ReactNode;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  onDismiss?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-wrap items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700",
        className,
      )}
    >
      <CircleAlert
        size={17}
        className="mt-0.5 shrink-0 text-red-600"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={title ? "mt-0.5" : ""}>{children}</div>}
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
        >
          {retrying && <LoadingSpinner size={13} />}
          {retrying ? "Retrying..." : "Try again"}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="shrink-0 rounded-md p-0.5 text-red-500 transition hover:bg-red-100"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export function InfoMessage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800",
        className,
      )}
    >
      <Info size={17} className="mt-0.5 shrink-0 text-sky-600" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function FieldError({
  id,
  message,
  className,
}: {
  id?: string;
  message?: string | null;
  className?: string;
}) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-600",
        className,
      )}
    >
      <CircleAlert size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
