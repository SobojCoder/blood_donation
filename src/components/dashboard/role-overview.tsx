"use client";

import Link from "next/link";
import {
  Activity,
  CalendarDays,
  ChartColumn,
  ChevronRight,
  ClipboardList,
  Droplet,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { ROLE_META, type DashboardRole } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";

type Stat = { label: string; value: string; hint: string; icon: LucideIcon };
type QuickAction = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};
type ActivityItem = { title: string; meta: string; time: string };

type OverviewConfig = {
  eyebrow: string;
  description: string;
  stats: Stat[];
  actions: QuickAction[];
  activity: ActivityItem[];
};

const OVERVIEW: Record<DashboardRole, OverviewConfig> = {
  donor: {
    eyebrow: "Donor overview",
    description:
      "Track your donations, find nearby requests, and keep your availability up to date.",
    stats: [
      { label: "Total donations", value: "8", hint: "+1 this month", icon: Droplet },
      { label: "Lives impacted", value: "24", hint: "3 lives per donation", icon: HeartHandshake },
      { label: "Next eligibility", value: "Ready", hint: "You can donate now", icon: ShieldCheck },
      { label: "Nearby requests", value: "12", hint: "Within your district", icon: MapPin },
    ],
    actions: [
      {
        title: "Find a request",
        description: "Browse open requests near you",
        href: "/dashboard/donor/requests",
        icon: HeartHandshake,
      },
      {
        title: "Book an appointment",
        description: "Pick a date and donation center",
        href: "/dashboard/donor/appointments",
        icon: CalendarDays,
      },
      {
        title: "Update profile",
        description: "Keep blood group and location current",
        href: "/profile",
        icon: User,
      },
    ],
    activity: [
      { title: "Donation completed", meta: "City Hospital · 1 unit", time: "2d ago" },
      { title: "Appointment confirmed", meta: "Narayanganj Sadar · 10:30 AM", time: "5d ago" },
      { title: "Profile verified", meta: "Blood group confirmed", time: "1w ago" },
    ],
  },
  volunteer: {
    eyebrow: "Volunteer overview",
    description:
      "See your assigned requests, upcoming camps, and the impact you are making.",
    stats: [
      { label: "Assigned tasks", value: "4", hint: "2 due today", icon: ClipboardList },
      { label: "Camps this month", value: "3", hint: "Next one on Friday", icon: MapPin },
      { label: "Hours volunteered", value: "26", hint: "Last 30 days", icon: CalendarDays },
      { label: "Requests completed", value: "41", hint: "All time", icon: ShieldCheck },
    ],
    actions: [
      {
        title: "View assignments",
        description: "See requests assigned to you",
        href: "/dashboard/volunteer/requests",
        icon: ClipboardList,
      },
      {
        title: "Browse camps",
        description: "Join an upcoming donation camp",
        href: "/dashboard/volunteer/camps",
        icon: MapPin,
      },
      {
        title: "Update availability",
        description: "Set your shifts for this week",
        href: "/dashboard/volunteer/schedule",
        icon: CalendarDays,
      },
    ],
    activity: [
      { title: "Task completed", meta: "Donor pickup · Dhaka", time: "1d ago" },
      { title: "Camp joined", meta: "Sonargaon donation camp", time: "4d ago" },
      { title: "Shift updated", meta: "Weekend availability", time: "1w ago" },
    ],
  },
  admin: {
    eyebrow: "Admin overview",
    description:
      "Monitor users, donor activity, and pending requests across the network.",
    stats: [
      { label: "Total users", value: "1,248", hint: "+36 this week", icon: Users },
      { label: "Active donors", value: "862", hint: "69% of users", icon: Droplet },
      { label: "Open requests", value: "37", hint: "8 marked urgent", icon: HeartHandshake },
      { label: "Pending verification", value: "9", hint: "Needs review", icon: ShieldCheck },
    ],
    actions: [
      {
        title: "Manage users",
        description: "Review accounts and roles",
        href: "/dashboard/admin/users",
        icon: Users,
      },
      {
        title: "Review requests",
        description: "Triage open and urgent requests",
        href: "/dashboard/admin/requests",
        icon: HeartHandshake,
      },
      {
        title: "View reports",
        description: "Donation and activity insights",
        href: "/dashboard/admin/reports",
        icon: ChartColumn,
      },
    ],
    activity: [
      { title: "New donor registered", meta: "Rahim Uddin · Dhaka", time: "1h ago" },
      { title: "Request flagged urgent", meta: "O- · Chattogram", time: "3h ago" },
      { title: "Volunteer verified", meta: "Sadia Akter", time: "1d ago" },
    ],
  },
};

export default function RoleOverview({ role }: { role: DashboardRole }) {
  const { data: session } = authClient.useSession();
  const meta = ROLE_META[role];
  const config = OVERVIEW[role];
  const firstName = session?.user.name?.trim().split(" ")[0] || "there";

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Hero */}
      <section
        className={cn(
          "relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-xl shadow-gray-200/60 sm:p-8",
          meta.hero
        )}
      >
        <div
          aria-hidden
          className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-16 right-20 h-40 w-40 rounded-full bg-white/10 blur-2xl"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
            <Sparkles size={13} />
            {config.eyebrow}
          </span>
          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
            Welcome back, {firstName}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-white/85">
            {config.description}
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {config.stats.map(({ label, value, hint, icon: Icon }) => (
          <div
            key={label}
            className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-2xl",
                meta.iconBg
              )}
            >
              <Icon size={19} />
            </span>
            <p className="mt-4 text-2xl font-extrabold text-gray-900">{value}</p>
            <p className="text-sm font-semibold text-gray-600">{label}</p>
            <p className="mt-1 text-xs text-gray-400">{hint}</p>
          </div>
        ))}
      </section>

      {/* Activity + quick actions */}
      <div className="grid gap-4 lg:grid-cols-5">
        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900">Recent activity</h3>
            <span className="text-xs font-semibold text-gray-400">This week</span>
          </div>

          {config.activity.length === 0 ? (
            <EmptyState
              compact
              className="mt-4"
              title="No recent activity"
              description="Your donation and request activity will appear here as things happen."
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {config.activity.map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-gray-50 bg-gray-50/60 p-3.5"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                      meta.iconBg
                    )}
                  >
                    <Activity size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500">{item.meta}</p>
                  </div>
                  <span className="ml-auto shrink-0 text-[11px] font-semibold text-gray-400">
                    {item.time}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <h3 className="font-extrabold text-gray-900">Quick actions</h3>

          <div className="mt-4 space-y-2.5">
            {config.actions.map(({ title, description, href, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className="group flex items-center gap-3 rounded-2xl border border-gray-100 p-3.5 transition hover:border-transparent hover:bg-gray-50"
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                    meta.iconBg
                  )}
                >
                  <Icon size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-gray-800">
                    {title}
                  </span>
                  <span className="block text-xs text-gray-500">
                    {description}
                  </span>
                </span>
                <ChevronRight
                  size={16}
                  className="text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-gray-500"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
