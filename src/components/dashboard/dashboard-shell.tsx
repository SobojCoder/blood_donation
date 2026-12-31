"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Droplet,
  HeartHandshake,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import UserAvatar from "@/components/user-avatar";
import {
  isDashboardRole,
  ROLE_META,
  roleSegmentFromPathname,
  type DashboardRole,
} from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { DashboardShellSkeleton } from "@/components/ui/skeleton";

type NavItem = { label: string; href: string; icon: LucideIcon };

const NAV: Record<DashboardRole, NavItem[]> = {
  donor: [
    { label: "Overview", href: "/dashboard/donor", icon: LayoutDashboard },
    { label: "My Donations", href: "/dashboard/donor/donations", icon: Droplet },
    { label: "Requests", href: "/dashboard/donor/requests", icon: HeartHandshake },
    { label: "Create Donation Request", href: "/dashboard/donor/create-donation-request", icon: CalendarDays },
    { label: "My Funding History", href: "/dashboard/donor/funding-history", icon: History },
    { label: "Profile", href: "/dashboard/donor/profile", icon: User },
  ],
  volunteer: [
    { label: "Overview", href: "/dashboard/volunteer", icon: LayoutDashboard },
    { label: "Assigned Requests", href: "/dashboard/volunteer/create-donation-request", icon: ClipboardList },
    { label: "All Requests", href: "/dashboard/volunteer/all-requests", icon: ClipboardList },
    { label: "My Funding History", href: "/dashboard/volunteer/funding-history", icon: History },
    { label: "Profile", href: "/dashboard/volunteer/profile", icon: User },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Requests", href: "/dashboard/admin/all-requests", icon: HeartHandshake },
    { label: "Create Donation Request", href: "/dashboard/admin/create-donation-request", icon: CalendarDays },
    { label: "My Funding History", href: "/dashboard/admin/funding-history", icon: History },
    { label: "Profile", href: "/dashboard/admin/profile", icon: User },
  ],
};

function isActive(
  pathname: string,
  href: string,
  role: DashboardRole,
) {
  const overviewHref = `/dashboard/${role}`;

  if (href === overviewHref) {
    return pathname === overviewHref || pathname === "/dashboard";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

type SidebarUser = { name: string; email: string; image?: string | null };

function SidebarContent({
  role,
  pathname,
  user,
  signingOut,
  onSignOut,
  onNavigate,
}: {
  role: DashboardRole;
  pathname: string;
  user: SidebarUser;
  signingOut: boolean;
  onSignOut: () => void;
  onNavigate?: () => void;
}) {
  const meta = ROLE_META[role];

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="px-5 py-6">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-lg shadow-rose-200">
            <Droplet size={24} fill="currentColor" />
          </span>
          <span>
            <span className="block text-lg font-extrabold tracking-tight text-gray-900">
              Life<span className="text-rose-600">Drop</span>
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.18em] text-gray-400">
              DASHBOARD
            </span>
          </span>
        </Link>
      </div>

      {/* Role banner */}
      <div className="px-4">
        <div
          className={cn(
            "rounded-2xl bg-gradient-to-br p-4 text-white shadow-lg shadow-gray-200/60",
            meta.accent
          )}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
            {meta.tagline}
          </p>
          <p className="mt-1 text-sm font-bold">{meta.label} access</p>
          <p className="mt-1 text-xs text-white/80">Every drop counts.</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {NAV[role].map(({ label, href, icon: Icon }) => {
          const active = isActive(pathname, href, role);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition",
                active
                  ? meta.active
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon size={18} className={active ? "" : "text-gray-400"} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-gray-100 p-3">
        <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
          <UserAvatar name={user.name} image={user.image} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-gray-900">{user.name}</p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-xl p-2 text-gray-400 transition hover:bg-white hover:text-red-600 disabled:opacity-50"
          >
            <LogOut size={17} />
          </button>
        </div>

        <Link
          href="/"
          onClick={onNavigate}
          className="mt-2 flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-gray-500 transition hover:text-rose-600"
        >
          <ArrowLeft size={14} />
          Back to website
        </Link>
      </div>
    </div>
  );
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  const sessionRole = isDashboardRole(session?.user?.role)
    ? session.user.role
    : "donor";
  const pathRole = roleSegmentFromPathname(pathname);
  const roleMismatch = Boolean(
    session?.user && pathRole && pathRole !== sessionRole,
  );
  const role = sessionRole;
  const meta = ROLE_META[role];
  const user = session?.user;
  const activeItem = NAV[role].find((item) =>
    isActive(pathname, item.href, role),
  );

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!isPending && user && roleMismatch) {
      router.replace("/forbidden");
    }
  }, [isPending, user, pathname, router, roleMismatch]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Could not sign out.");
        return;
      }
      toast.success("Signed out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  if (!user || roleMismatch) {
    return <DashboardShellSkeleton label="Loading your dashboard..." />;
  }

  const sidebar = (onNavigate?: () => void) => (
    <SidebarContent
      role={role}
      pathname={pathname}
      user={user}
      signingOut={signingOut}
      onSignOut={handleSignOut}
      onNavigate={onNavigate}
    />
  );

  return (
    <div className="relative min-h-screen w-full min-w-0 bg-[#faf8f8]">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(244,63,94,0.08),transparent_45%)]"
      />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-gray-100 bg-white lg:flex">
        {sidebar()}
      </aside>

      {/* Mobile / tablet drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-5 z-10 rounded-xl p-2 text-gray-500 transition hover:bg-gray-100"
            >
              <X size={20} />
            </button>
            {sidebar(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="rounded-xl p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                {meta.tagline}
              </p>
              <h1 className="truncate text-lg font-extrabold text-gray-900">
                {activeItem?.label ?? "Overview"}
              </h1>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/"
                className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-gray-500 transition hover:bg-gray-100 hover:text-rose-600 sm:block"
              >
                <Home size={25} className="mr-1" />
              </Link>
              <span
                className={cn(
                  "hidden rounded-full px-3 py-1 text-xs font-bold sm:block",
                  meta.chip
                )}
              >
                {meta.label}
              </span>
              <UserAvatar name={user.name} image={user.image} size="sm" />
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
