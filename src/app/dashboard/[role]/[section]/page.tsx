"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Construction } from "lucide-react";
import { isDashboardRole, ROLE_META } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

export default function DashboardSectionPage() {
  const params = useParams<{ role: string; section: string }>();

  const roleParam = Array.isArray(params.role) ? params.role[0] : params.role;
  const role = isDashboardRole(roleParam) ? roleParam : "donor";
  const sectionParam = Array.isArray(params.section)
    ? params.section[0]
    : params.section;
  const title = (sectionParam || "Section").replace(/-/g, " ");
  const meta = ROLE_META[role];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <span
          className={cn(
            "mx-auto flex h-14 w-14 items-center justify-center rounded-2xl",
            meta.iconBg
          )}
        >
          <Construction size={26} />
        </span>

        <h2 className="mt-5 text-2xl font-extrabold capitalize text-gray-900">
          {title}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
          This {meta.label.toLowerCase()} section is being built. The dashboard
          layout is already in place for it.
        </p>

        <Link
          href={`/dashboard/${role}`}
          className={cn(
            "mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-90",
            meta.accent
          )}
        >
          <ArrowLeft size={16} />
          Back to overview
        </Link>
      </div>
    </div>
  );
}
