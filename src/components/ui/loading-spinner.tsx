import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingSpinner({
  size = 18,
  className,
  label,
}: {
  size?: number;
  className?: string;
  label?: string;
}) {
  const spinner = (
    <LoaderCircle
      size={size}
      aria-hidden={label ? undefined : "true"}
      className={cn("animate-spin", className)}
    />
  );

  if (label) {
    return (
      <span role="status" className="inline-flex items-center gap-2">
        {spinner}
        <span>{label}</span>
      </span>
    );
  }

  return spinner;
}

export function PageLoader({
  label = "Loading...",
  className,
  minHeight = "min-h-[40vh]",
}: {
  label?: string;
  className?: string;
  minHeight?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-12 text-gray-500",
        minHeight,
        className,
      )}
    >
      <span className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <LoaderCircle size={26} className="animate-spin" />
      </span>
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
