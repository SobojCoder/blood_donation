"use client";

import { useEffect, type ReactNode } from "react";
import { CircleAlert, type LucideIcon } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { cn } from "@/lib/utils";

const TONES = {
  primary: {
    icon: "bg-rose-50 text-rose-600",
    button: "bg-rose-600 hover:bg-rose-700",
  },
  danger: {
    icon: "bg-red-50 text-red-600",
    button: "bg-red-600 hover:bg-red-700",
  },
  success: {
    icon: "bg-emerald-50 text-emerald-600",
    button: "bg-emerald-600 hover:bg-emerald-700",
  },
} as const;

export type ConfirmationTone = keyof typeof TONES;

export function ConfirmationDialog({
  titleId,
  title,
  description,
  confirmLabel,
  loadingLabel,
  cancelLabel = "Cancel",
  icon: Icon = CircleAlert,
  tone = "primary",
  loading = false,
  onCancel,
  onConfirm,
}: {
  titleId: string;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  loadingLabel: string;
  cancelLabel?: string;
  icon?: LucideIcon;
  tone?: ConfirmationTone;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const toneStyles = TONES[tone];

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!loading) onCancel();
      }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className={cn(
            "mx-auto flex h-12 w-12 items-center justify-center rounded-full",
            toneStyles.icon,
          )}
        >
          <Icon size={22} aria-hidden="true" />
        </div>

        <h2
          id={titleId}
          className="mt-4 text-center text-lg font-extrabold text-gray-900"
        >
          {title}
        </h2>
        <div className="mt-2 text-center text-sm text-gray-500">
          {description}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60",
              toneStyles.button,
            )}
          >
            {loading ? (
              <>
                <LoadingSpinner size={15} />
                {loadingLabel}
              </>
            ) : (
              <>
                <Icon size={15} aria-hidden="true" />
                {confirmLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
