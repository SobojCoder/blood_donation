export type DashboardRole = "admin" | "donor" | "volunteer";

export const DASHBOARD_ROLES: DashboardRole[] = ["donor", "volunteer", "admin"];

export function isDashboardRole(value: unknown): value is DashboardRole {
  return value === "admin" || value === "donor" || value === "volunteer";
}

export function roleSegmentFromPathname(
  pathname: string,
): DashboardRole | null {
  const segment = pathname.split("/")[2];
  return isDashboardRole(segment) ? segment : null;
}

export function roleFromPathname(
  pathname: string,
  fallback: DashboardRole = "donor",
): DashboardRole {
  return roleSegmentFromPathname(pathname) ?? fallback;
}

type RoleMeta = {
  label: string;
  tagline: string;
  accent: string;
  hero: string;
  soft: string;
  softText: string;
  iconBg: string;
  active: string;
  chip: string;
};

export const ROLE_META = {
  donor: {
    label: "Donor",
    tagline: "Donor workspace",
    accent: "from-rose-500 to-red-500",
    hero: "from-rose-600 via-rose-500 to-red-500",
    soft: "bg-rose-50",
    softText: "text-rose-700",
    iconBg: "bg-rose-50 text-rose-600",
    active: "bg-rose-50 text-rose-700",
    chip: "bg-rose-100 text-rose-700",
  },
  volunteer: {
    label: "Volunteer",
    tagline: "Volunteer workspace",
    accent: "from-emerald-500 to-teal-500",
    hero: "from-emerald-600 via-emerald-500 to-teal-500",
    soft: "bg-emerald-50",
    softText: "text-emerald-700",
    iconBg: "bg-emerald-50 text-emerald-600",
    active: "bg-emerald-50 text-emerald-700",
    chip: "bg-emerald-100 text-emerald-700",
  },
  admin: {
    label: "Admin",
    tagline: "Admin workspace",
    accent: "from-violet-500 to-indigo-500",
    hero: "from-violet-600 via-violet-500 to-indigo-500",
    soft: "bg-violet-50",
    softText: "text-violet-700",
    iconBg: "bg-violet-50 text-violet-600",
    active: "bg-violet-50 text-violet-700",
    chip: "bg-violet-100 text-violet-700",
  },
} satisfies Record<DashboardRole, RoleMeta>;
