"use client";

import { Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { ROLE_META, type DashboardRole } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

export default function OverviewWelcome({
  role,
  eyebrow,
  description,
}: {
  role: DashboardRole;
  eyebrow: string;
  description: string;
}) {
  const { data: session } = authClient.useSession();
  const meta = ROLE_META[role];
  const name = session?.user?.name?.trim() || "there";

  return (
    <section
      aria-labelledby="dashboard-welcome-heading"
      className={cn(
        "relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-xl shadow-gray-200/60 sm:p-8",
        meta.hero,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-16 right-20 h-40 w-40 rounded-full bg-white/10 blur-2xl"
      />

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
          <Sparkles size={13} aria-hidden="true" />
          {eyebrow}
        </span>

        <h2
          id="dashboard-welcome-heading"
          className="mt-4 text-2xl font-extrabold sm:text-3xl"
        >
          Welcome back, {name}!
        </h2>

        <p className="mt-2 max-w-2xl text-sm text-white/85">{description}</p>
      </div>
    </section>
  );
}
