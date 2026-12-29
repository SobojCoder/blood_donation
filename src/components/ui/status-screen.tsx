import type { ReactNode } from "react";
import { Droplet, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatusScreen({
  icon: Icon = Droplet,
  eyebrow,
  code,
  title,
  description,
  actions,
  fullScreen = true,
  className,
}: {
  icon?: LucideIcon;
  eyebrow?: string;
  code?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  fullScreen?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex items-center justify-center bg-gradient-to-br from-rose-50 via-white to-red-50 px-4 py-12",
        fullScreen ? "min-h-screen" : "min-h-[60vh] rounded-3xl",
        className,
      )}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-xl shadow-rose-100/50 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full border-[28px] border-rose-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 h-40 w-40 rounded-full border-[24px] border-red-50"
        />

        <div className="relative">
          <div className="mb-6 inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-gray-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-lg shadow-rose-200">
              <Droplet size={19} fill="currentColor" aria-hidden="true" />
            </span>
            Life<span className="-ml-2 text-rose-600">Drop</span>
          </div>

          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Icon size={30} aria-hidden="true" />
          </span>

          {eyebrow && (
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-rose-500">
              {eyebrow}
            </p>
          )}

          {code && (
            <p className="mt-2 text-5xl font-extrabold tracking-tight text-rose-600">
              {code}
            </p>
          )}

          <h1 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500">
            {description}
          </p>

          {actions && (
            <div className="mt-7 flex flex-col-reverse justify-center gap-3 sm:flex-row">
              {actions}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
