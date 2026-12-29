import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  compact = false,
  className,
  iconClassName,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
  iconClassName?: string;
}) {
  const Heading = compact ? "h3" : "h2";

  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-gray-200 bg-white text-center",
        compact ? "p-6" : "p-10",
        className,
      )}
    >
      <span
        className={cn(
          "mx-auto flex items-center justify-center rounded-2xl bg-rose-50 text-rose-600",
          compact ? "h-11 w-11" : "h-14 w-14",
          iconClassName,
        )}
      >
        <Icon size={compact ? 22 : 26} aria-hidden="true" />
      </span>

      <Heading
        className={cn(
          "font-bold text-gray-900",
          compact ? "mt-3 text-base" : "mt-4 text-lg",
        )}
      >
        {title}
      </Heading>

      {description && (
        <p
          className={cn(
            "mx-auto max-w-md text-gray-500",
            compact ? "mt-1 text-xs" : "mt-1 text-sm",
          )}
        >
          {description}
        </p>
      )}

      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
