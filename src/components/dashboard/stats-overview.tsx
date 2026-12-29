"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Droplet,
  HeartHandshake,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  getDashboardStats,
  type DashboardStats,
} from "@/lib/api/dashboard-stats";
import type { ManagedUser, UserRole, UserStatus } from "@/lib/api/users";
import {
  USER_ROLE_LABELS,
  USER_STATUS_LABELS,
} from "@/lib/action/users";
import { formatFundingAmount } from "@/lib/funding/funding";
import type { DashboardRole } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import OverviewWelcome from "@/components/dashboard/overview-welcome";
import UserAvatar from "@/components/user-avatar";
import { ErrorState } from "@/components/ui/error-state";
import { SkeletonLoader } from "@/components/ui/skeleton";

const RECENT_USERS_COUNT = 4;

const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  donor: "bg-rose-50 text-rose-700 ring-rose-600/10",
  volunteer: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  admin: "bg-violet-50 text-violet-700 ring-violet-600/10",
};

const STATUS_BADGE_CLASSES: Record<UserStatus, string> = {
  active: "bg-green-50 text-green-700 ring-green-600/10",
  blocked: "bg-red-50 text-red-700 ring-red-600/10",
};

function formatJoinedDate(value?: string | null) {
  if (!value) return "Join date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Join date unavailable";

  return `Joined ${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

type StatCard = {
  title: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  iconClass: string;
  cardClass: string;
};

function buildStatCards(stats: DashboardStats): StatCard[] {
  const donorCount = stats.totalDonors.toLocaleString("en-US");

  return [
    {
      title: "Total Users (Donors)",
      value: stats.totalUsers.toLocaleString("en-US"),
      hint: `${donorCount} registered donor${stats.totalDonors === 1 ? "" : "s"}`,
      icon: Users,
      iconClass: "bg-violet-50 text-violet-600",
      cardClass: "from-violet-50/70",
    },
    {
      title: "Total Funding",
      value: formatFundingAmount(stats.totalFunding, stats.fundingCurrency),
      hint: "Confirmed paid contributions",
      icon: HeartHandshake,
      iconClass: "bg-rose-50 text-rose-600",
      cardClass: "from-rose-50/70",
    },
    {
      title: "Total Blood Donation Requests",
      value: stats.totalDonationRequests.toLocaleString("en-US"),
      hint: "Requests created across LifeDrop",
      icon: Droplet,
      iconClass: "bg-sky-50 text-sky-600",
      cardClass: "from-sky-50/70",
    },
  ];
}

function StatsCardsSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-5 sm:space-y-6"
    >
      <span className="sr-only">Loading dashboard statistics...</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
          >
            <SkeletonLoader className="h-12 w-12" rounded="rounded-2xl" />
            <SkeletonLoader className="mt-5 h-8 w-28" />
            <SkeletonLoader className="mt-2 h-4 w-40 max-w-full" />
            <SkeletonLoader className="mt-2 h-3 w-32 max-w-full" />
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
          <SkeletonLoader className="h-5 w-40" />
          <SkeletonLoader className="mt-2 h-4 w-64 max-w-full" />
        </div>
        <div className="divide-y divide-gray-100">
          {Array.from({ length: RECENT_USERS_COUNT }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <SkeletonLoader className="h-11 w-11 shrink-0" rounded="rounded-full" />
                <div className="min-w-0 space-y-2">
                  <SkeletonLoader className="h-4 w-36 max-w-full" />
                  <SkeletonLoader className="h-3 w-48 max-w-full" />
                </div>
              </div>
              <SkeletonLoader className="hidden h-3 w-28 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RecentUsersSection({
  users,
  isAdmin,
}: {
  users: ManagedUser[];
  isAdmin: boolean;
}) {
  return (
    <section
      aria-labelledby="recent-users-heading"
      className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
        <div>
          <h2
            id="recent-users-heading"
            className="text-base font-bold text-gray-900"
          >
            Recent Users
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            The latest people who joined LifeDrop.
          </p>
        </div>

        {isAdmin ? (
          <Link
            href="/dashboard/admin/users"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
          >
            Manage users
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        ) : (
          <span className="rounded-full bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-500">
            Latest {users.length}
          </span>
        )}
      </div>

      {users.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-10 text-center sm:px-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
            <UserRound size={22} aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-bold text-gray-900">
            No users yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            New community members will appear here as soon as they sign up.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {users.map((user) => (
            <li
              key={user._id}
              className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar
                  name={user.name || user.email}
                  image={user.image}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-gray-900">
                      {user.name || "Unnamed user"}
                    </p>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset",
                        ROLE_BADGE_CLASSES[user.role] ??
                          ROLE_BADGE_CLASSES.donor,
                      )}
                    >
                      {USER_ROLE_LABELS[user.role] ?? user.role}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset",
                        STATUS_BADGE_CLASSES[user.status] ??
                          STATUS_BADGE_CLASSES.active,
                      )}
                    >
                      {USER_STATUS_LABELS[user.status] ?? user.status}
                    </span>
                  </div>
                  <p className="truncate text-xs text-gray-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <p className="shrink-0 pl-14 text-xs text-gray-400 sm:pl-0">
                {formatJoinedDate(user.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function StatsOverview({
  role,
}: {
  role: Exclude<DashboardRole, "donor">;
}) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      setLoading(true);
      setError("");

      try {
        const data = await getDashboardStats();

        if (active) {
          setStats(data);
          setError("");
        }
      } catch (loadError) {
        if (!active) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load dashboard statistics.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRetry() {
    if (loading) return;
    setReloadKey((key) => key + 1);
  }

  const isAdmin = role === "admin";

  return (
    <div className="space-y-5 sm:space-y-6">
      <OverviewWelcome
        role={role}
        eyebrow={isAdmin ? "Admin overview" : "Volunteer overview"}
        description={
          isAdmin
            ? "Here's a real-time snapshot of the LifeDrop community you help lead."
            : "Here's the latest community impact you help make possible."
        }
      />

      {loading ? (
        <StatsCardsSkeleton />
      ) : error ? (
        <ErrorState
          title="Could not load platform statistics"
          description={error}
          onRetry={handleRetry}
          retrying={loading}
        />
      ) : stats ? (
        <div className="space-y-5 sm:space-y-6">
          <section
            aria-label="Platform statistics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {buildStatCards(stats).map(
              ({ title, value, hint, icon: Icon, iconClass, cardClass }) => (
                <article
                  key={title}
                  className={cn(
                    "relative overflow-hidden rounded-2xl border border-gray-100 bg-gradient-to-br to-white p-5 shadow-sm sm:p-6",
                    cardClass,
                  )}
                >
                  <span
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl",
                      iconClass,
                    )}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </span>

                  <p className="mt-5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                    {value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {title}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">{hint}</p>
                </article>
              ),
            )}
          </section>

          <RecentUsersSection
            users={stats.recentUsers ?? []}
            isAdmin={isAdmin}
          />
        </div>
      ) : null}
    </div>
  );
}
