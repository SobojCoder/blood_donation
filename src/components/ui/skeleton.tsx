import { cn } from "@/lib/utils";

/* ---------------------------------- Base --------------------------------- */

export function SkeletonLoader({
  className,
  rounded = "rounded-xl",
}: {
  className?: string;
  rounded?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer bg-gray-100", rounded, className)}
    />
  );
}

function LoadingLabel({ label }: { label: string }) {
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {label}
    </span>
  );
}

/* ------------------------------- Table preset ------------------------------ */

export function TableSkeleton({
  rows = 6,
  label = "Loading data...",
  className,
}: {
  rows?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6",
        className,
      )}
    >
      <LoadingLabel label={label} />
      <div className="flex items-center justify-between gap-4">
        <SkeletonLoader className="h-7 w-48" />
        <SkeletonLoader className="h-10 w-28" />
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <SkeletonLoader className="h-11 flex-1" />
        <SkeletonLoader className="h-11 w-full sm:w-40" />
        <SkeletonLoader className="h-11 w-full sm:w-40" />
      </div>
      <div className="mt-5 space-y-2.5">
        <SkeletonLoader className="h-10" rounded="rounded-lg" />
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-[1fr_1fr_auto] items-center gap-4 rounded-xl border border-gray-50 px-4 py-3.5"
          >
            <div className="space-y-2">
              <SkeletonLoader className="h-4 w-3/4 max-w-40" />
              <SkeletonLoader className="h-3 w-1/2 max-w-28" />
            </div>
            <div className="space-y-2">
              <SkeletonLoader className="h-4 w-2/3 max-w-36" />
              <SkeletonLoader className="h-3 w-1/3 max-w-24" />
            </div>
            <SkeletonLoader className="h-8 w-20" rounded="rounded-full" />
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <SkeletonLoader className="h-4 w-40" />
        <SkeletonLoader className="h-9 w-44" />
      </div>
    </div>
  );
}

/* ----------------------------- Card grid preset ---------------------------- */

export function CardGridSkeleton({
  count = 6,
  label = "Loading donation requests...",
  className,
}: {
  count?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("", className)}>
      <LoadingLabel label={label} />
      <SkeletonLoader className="h-5 w-56" />
      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <SkeletonLoader className="h-14 w-14" rounded="rounded-2xl" />
              <SkeletonLoader className="h-8 w-16" rounded="rounded-full" />
            </div>
            <SkeletonLoader className="mt-5 h-6 w-2/3" />
            <SkeletonLoader className="mt-2.5 h-4 w-1/2" />
            <div className="mt-5 space-y-3">
              <div className="flex gap-3">
                <SkeletonLoader className="h-5 w-5 shrink-0" rounded="rounded-md" />
                <div className="flex-1 space-y-2">
                  <SkeletonLoader className="h-4 w-3/4" />
                  <SkeletonLoader className="h-3 w-full" />
                </div>
              </div>
              <div className="flex gap-3">
                <SkeletonLoader className="h-5 w-5 shrink-0" rounded="rounded-md" />
                <SkeletonLoader className="h-4 w-2/3" />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
              <SkeletonLoader className="h-3 w-14" />
              <SkeletonLoader className="h-6 w-20" rounded="rounded-full" />
            </div>
            <SkeletonLoader className="mt-4 h-11 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------- Overview dashboard --------------------------- */

export function OverviewSkeleton({
  label = "Loading dashboard overview...",
}: {
  label?: string;
}) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <LoadingLabel label={label} />
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-100 via-rose-50 to-red-50 p-6 sm:p-8">
        <SkeletonLoader className="h-6 w-36" rounded="rounded-full" />
        <SkeletonLoader className="mt-5 h-8 w-64 max-w-full" />
        <SkeletonLoader className="mt-3 h-4 w-full max-w-xl" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <SkeletonLoader className="h-10 w-10" rounded="rounded-2xl" />
            <SkeletonLoader className="mt-4 h-7 w-20" />
            <SkeletonLoader className="mt-2 h-4 w-28" />
            <SkeletonLoader className="mt-2 h-3 w-24" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <SkeletonLoader className="h-5 w-32" />
            <SkeletonLoader className="h-3 w-16" />
          </div>
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-2xl border border-gray-50 bg-gray-50/60 p-3.5"
              >
                <SkeletonLoader className="h-9 w-9 shrink-0" rounded="rounded-xl" />
                <div className="flex-1 space-y-2">
                  <SkeletonLoader className="h-4 w-1/2" />
                  <SkeletonLoader className="h-3 w-1/3" />
                </div>
                <SkeletonLoader className="h-3 w-12" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <SkeletonLoader className="h-5 w-28" />
          <div className="mt-4 space-y-2.5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-2xl border border-gray-100 p-3.5"
              >
                <SkeletonLoader className="h-9 w-9 shrink-0" rounded="rounded-xl" />
                <div className="flex-1 space-y-2">
                  <SkeletonLoader className="h-4 w-2/3" />
                  <SkeletonLoader className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Profile preset ----------------------------- */

export function ProfileSkeleton({
  label = "Loading your profile...",
}: {
  label?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <LoadingLabel label={label} />
      <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-rose-100 via-rose-50 to-red-50 p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <SkeletonLoader className="h-20 w-20 shrink-0" rounded="rounded-full" />
            <div className="flex-1 space-y-2.5">
              <SkeletonLoader className="h-3 w-20" />
              <SkeletonLoader className="h-7 w-48 max-w-full" />
              <SkeletonLoader className="h-6 w-20" rounded="rounded-full" />
            </div>
            <SkeletonLoader className="h-10 w-32" />
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <SkeletonLoader className="h-4 w-28" />
                <SkeletonLoader className="h-12 w-full" />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <SkeletonLoader className="h-4 w-28" />
            <SkeletonLoader className="h-20 w-full" rounded="rounded-2xl" />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <SkeletonLoader className="h-4 w-24" />
                <SkeletonLoader className="h-12 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Form preset ------------------------------- */

export function FormSkeleton({
  label = "Loading form...",
  fields = 8,
  className,
}: {
  label?: string;
  fields?: number;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-3xl", className)}>
      <LoadingLabel label={label} />
      <SkeletonLoader className="h-4 w-44" />
      <div className="mt-6 flex items-center gap-4">
        <SkeletonLoader className="h-12 w-12" />
        <div className="flex-1 space-y-2">
          <SkeletonLoader className="h-7 w-64 max-w-full" />
          <SkeletonLoader className="h-4 w-80 max-w-full" />
        </div>
      </div>
      <div className="mt-7 space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: fields }).map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonLoader className="h-4 w-28" />
              <SkeletonLoader className="h-12 w-full" />
            </div>
          ))}
        </div>
        <SkeletonLoader className="h-12 w-full" />
      </div>
    </div>
  );
}

/* ----------------------------- Funding preset ----------------------------- */

export function FundingSkeleton({
  label = "Loading funding page...",
}: {
  label?: string;
}) {
  return (
    <div className="mx-auto max-w-6xl">
      <LoadingLabel label={label} />
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-100 via-rose-50 to-red-50 px-6 py-8 shadow-sm sm:px-10 sm:py-10">
        <SkeletonLoader className="h-9 w-44" />
        <SkeletonLoader className="mt-4 h-4 w-full max-w-xl" />
        <SkeletonLoader className="mt-6 h-12 w-full sm:w-36" />
      </div>
      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-2">
            <SkeletonLoader className="h-6 w-44" />
            <SkeletonLoader className="h-4 w-72 max-w-full" />
          </div>
          <SkeletonLoader className="h-7 w-32" rounded="rounded-full" />
        </div>
        <div className="space-y-3 p-6">
          <SkeletonLoader className="h-10" rounded="rounded-lg" />
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 py-2">
              <SkeletonLoader className="h-4 w-8" />
              <div className="flex items-center gap-3">
                <SkeletonLoader className="h-9 w-9" rounded="rounded-full" />
                <SkeletonLoader className="h-4 w-32 max-w-full" />
              </div>
              <SkeletonLoader className="h-4 w-16" />
              <SkeletonLoader className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Dashboard funding history ------------------------ */

export function FundingHistoryDashboardSkeleton({
  label = "Loading your funding history...",
}: {
  label?: string;
}) {
  return (
    <div>
      <LoadingLabel label={label} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <SkeletonLoader className="h-8 w-56" />
          <SkeletonLoader className="mt-2.5 h-4 w-72 max-w-full" />
        </div>
        <SkeletonLoader className="h-10 w-28" />
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <SkeletonLoader className="h-12 w-12" rounded="rounded-2xl" />
          <div className="space-y-2">
            <SkeletonLoader className="h-3 w-24" />
            <SkeletonLoader className="h-7 w-32" />
          </div>
        </div>
        <SkeletonLoader className="h-7 w-32" rounded="rounded-full" />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
          <SkeletonLoader className="h-5 w-40" />
          <SkeletonLoader className="mt-2 h-4 w-72 max-w-full" />
        </div>
        <div className="space-y-3 p-5 sm:p-6">
          <SkeletonLoader className="h-10" rounded="rounded-lg" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-4 py-2"
            >
              <SkeletonLoader className="h-4 w-8" />
              <div className="space-y-2">
                <SkeletonLoader className="h-4 w-28 max-w-full" />
                <SkeletonLoader className="h-3 w-40 max-w-full" />
              </div>
              <SkeletonLoader className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------- Dashboard shell skeleton ----------------------- */

export function DashboardShellSkeleton({
  label = "Loading your dashboard...",
}: {
  label?: string;
}) {
  return (
    <div className="relative min-h-screen w-full min-w-0 bg-[#faf8f8]">
      <LoadingLabel label={label} />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-gray-100 bg-white p-5 lg:flex">
        <div className="flex items-center gap-2.5">
          <SkeletonLoader className="h-11 w-11" rounded="rounded-2xl" />
          <div className="space-y-2">
            <SkeletonLoader className="h-5 w-24" />
            <SkeletonLoader className="h-2.5 w-16" />
          </div>
        </div>
        <SkeletonLoader className="mt-6 h-24 w-full" rounded="rounded-2xl" />
        <div className="mt-5 space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <SkeletonLoader key={index} className="h-11 w-full" rounded="rounded-2xl" />
          ))}
        </div>
        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
          <SkeletonLoader className="h-9 w-9" rounded="rounded-full" />
          <div className="flex-1 space-y-2">
            <SkeletonLoader className="h-3.5 w-24" />
            <SkeletonLoader className="h-3 w-32 max-w-full" />
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <SkeletonLoader className="h-9 w-9 lg:hidden" />
            <div className="space-y-2">
              <SkeletonLoader className="h-2.5 w-24" />
              <SkeletonLoader className="h-5 w-32" />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <SkeletonLoader className="hidden h-9 w-24 sm:block" rounded="rounded-full" />
              <SkeletonLoader className="h-9 w-9" rounded="rounded-full" />
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="space-y-5 sm:space-y-6">
            <SkeletonLoader className="h-44 w-full" rounded="rounded-3xl" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <SkeletonLoader key={index} className="h-32 w-full" rounded="rounded-3xl" />
              ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-5">
              <SkeletonLoader className="h-64 w-full lg:col-span-3" rounded="rounded-3xl" />
              <SkeletonLoader className="h-64 w-full lg:col-span-2" rounded="rounded-3xl" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ---------------------------- Global root preset --------------------------- */

export function GlobalPageSkeleton({
  label = "Loading page...",
}: {
  label?: string;
}) {
  return (
    <div className="min-h-screen bg-white">
      <LoadingLabel label={label} />
      <div className="flex h-16 items-center justify-between border-b border-gray-100 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <SkeletonLoader className="h-9 w-9" rounded="rounded-xl" />
          <SkeletonLoader className="h-5 w-24" />
        </div>
        <div className="hidden items-center gap-6 sm:flex">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonLoader key={index} className="h-4 w-20" />
          ))}
        </div>
        <SkeletonLoader className="h-9 w-24" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SkeletonLoader className="h-64 w-full sm:h-80" rounded="rounded-3xl" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <SkeletonLoader className="h-11 w-11" rounded="rounded-2xl" />
              <SkeletonLoader className="h-5 w-1/2" />
              <SkeletonLoader className="h-3.5 w-full" />
              <SkeletonLoader className="h-3.5 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
