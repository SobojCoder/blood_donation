"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Inbox,
  LoaderCircle,
  Mail,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
  UserCheck,
  UserX,
  X,
  type LucideIcon,
} from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import { getUsers, type ManagedUser, type UserStatus } from "@/lib/api/users";
import {
  USER_ROLES,
  USER_ROLE_LABELS,
  USER_STATUSES,
  USER_STATUS_LABELS,
  updateUserRole,
  updateUserStatus,
  type UserRole,
} from "@/lib/action/users";

const PAGE_SIZE = 8;

const ROLE_SELECT_STYLES: Record<UserRole, string> = {
  donor: "bg-rose-50 text-rose-700",
  volunteer: "bg-emerald-50 text-emerald-700",
  admin: "bg-violet-50 text-violet-700",
};

const fieldClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-50";

const CONFIRM_TONES = {
  primary: {
    icon: "bg-rose-50 text-rose-600",
    button: "bg-rose-600 hover:bg-rose-700",
  },
  danger: {
    icon: "bg-red-50 text-red-600",
    button: "bg-red-600 hover:bg-red-700",
  },
  success: {
    icon: "bg-emerald-50 text-emerald-600",
    button: "bg-emerald-600 hover:bg-emerald-700",
  },
} as const;

type ConfirmTone = keyof typeof CONFIRM_TONES;

function normalizeEmail(email?: string | null) {
  return (email ?? "").trim().toLowerCase();
}

function isOwnUser(user: ManagedUser, adminEmail: string) {
  const admin = normalizeEmail(adminEmail);
  return Boolean(admin) && normalizeEmail(user.email) === admin;
}

function displayValue(value?: string | null) {
  const text = value?.trim();
  return text ? text : "—";
}

/* ------------------------------- Skeleton ------------------------------- */

function TableSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="animate-pulse space-y-3">
        <div className="h-10 rounded-xl bg-gray-100" />
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-16 rounded-xl bg-gray-50" />
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-gray-500">
        Loading users...
      </p>
    </div>
  );
}

/* ------------------------------ Empty state ----------------------------- */

function EmptyState({
  hasFilters,
  onReset,
}: {
  hasFilters: boolean;
  onReset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        {hasFilters ? <SearchX size={26} /> : <Inbox size={26} />}
      </span>

      <h2 className="mt-4 text-lg font-bold text-gray-900">
        {hasFilters
          ? "No users match your filters"
          : "No registered users yet"}
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
        {hasFilters
          ? "Try a different name, email, role, or status, or reset the filters to see all users."
          : "New user accounts will appear here once people register."}
      </p>

      {hasFilters && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          <RotateCcw size={15} />
          Reset Filters
        </button>
      )}
    </div>
  );
}

/* ------------------------------ Error state ----------------------------- */

function LoadErrorState({
  message,
  retrying,
  onRetry,
}: {
  message: string;
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <CircleAlert size={26} />
      </span>

      <h2 className="mt-4 text-lg font-bold text-gray-900">
        Could not load users
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
      >
        <RefreshCw size={15} className={retrying ? "animate-spin" : ""} />
        {retrying ? "Retrying..." : "Try again"}
      </button>
    </div>
  );
}

/* ------------------------------ Status badge ----------------------------- */

function StatusBadge({ status }: { status: UserStatus }) {
  const blocked = status === "blocked";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
        blocked
          ? "bg-red-50 text-red-700"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          blocked ? "bg-red-500" : "bg-emerald-500"
        }`}
      />
      {USER_STATUS_LABELS[status]}
    </span>
  );
}

/* --------------------------- Confirm dialog ---------------------------- */

function ConfirmDialog({
  titleId,
  title,
  description,
  confirmLabel,
  loadingLabel,
  icon: Icon,
  tone = "primary",
  loading,
  onCancel,
  onConfirm,
}: {
  titleId: string;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  loadingLabel: string;
  icon: LucideIcon;
  tone?: ConfirmTone;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const toneStyles = CONFIRM_TONES[tone];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!loading) onCancel();
      }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${toneStyles.icon}`}
        >
          <Icon size={22} />
        </div>

        <h2
          id={titleId}
          className="mt-4 text-center text-lg font-extrabold text-gray-900"
        >
          {title}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500">
          {description}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${toneStyles.button}`}
          >
            {loading ? (
              <>
                <LoaderCircle size={15} className="animate-spin" />
                {loadingLabel}
              </>
            ) : (
              <>
                <Icon size={15} />
                {confirmLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- User management ---------------------------- */

export default function AdminUsersTable({
  adminEmail,
}: {
  adminEmail: string;
}) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "">("");
  const [page, setPage] = useState(1);

  const [roleTarget, setRoleTarget] = useState<{
    id: string;
    role: UserRole;
  } | null>(null);
  const [statusTarget, setStatusTarget] = useState<{
    id: string;
    status: UserStatus;
  } | null>(null);
  const [updating, setUpdating] = useState(false);

  // Load all users (re-runs when the admin clicks Refresh/Retry).
  useEffect(() => {
    let active = true;

    getUsers()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setError("");
      })
      .catch((fetchError) => {
        if (!active) return;
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load users.",
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        setRefreshing(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRefresh() {
    if (loading || refreshing) return;
    if (users.length === 0) setLoading(true);
    setRefreshing(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  /* ----------------------------- Filtering ----------------------------- */

  const search = searchTerm.trim().toLowerCase();

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      !search ||
      [user.name, user.email].some((value) =>
        value?.toLowerCase().includes(search),
      );

    const matchesRole = !roleFilter || user.role === roleFilter;
    const matchesStatus = !statusFilter || user.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleUsers = filteredUsers.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );
  const hasActiveFilters = Boolean(
    searchTerm.trim() || roleFilter || statusFilter,
  );

  const roleUser = roleTarget
    ? (users.find((user) => user._id === roleTarget.id) ?? null)
    : null;
  const statusUser = statusTarget
    ? (users.find((user) => user._id === statusTarget.id) ?? null)
    : null;

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(event.target.value);
    setPage(1);
  }

  function handleRoleFilterChange(event: ChangeEvent<HTMLSelectElement>) {
    setRoleFilter(event.target.value as UserRole | "");
    setPage(1);
  }

  function handleStatusFilterChange(event: ChangeEvent<HTMLSelectElement>) {
    setStatusFilter(event.target.value as UserStatus | "");
    setPage(1);
  }

  function handleResetFilters() {
    setSearchTerm("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(1);
  }

  /* ------------------------------ Actions ------------------------------ */

  function handleRoleSelect(user: ManagedUser, nextRole: UserRole) {
    if (nextRole === user.role) return;

    if (isOwnUser(user, adminEmail)) {
      toast.error("You cannot change your own role.");
      return;
    }

    setStatusTarget(null);
    setRoleTarget({ id: user._id, role: nextRole });
  }

  function handleStatusClick(user: ManagedUser) {
    const nextStatus: UserStatus =
      user.status === "blocked" ? "active" : "blocked";

    if (isOwnUser(user, adminEmail)) {
      toast.error("You cannot block or unblock your own account.");
      return;
    }

    setRoleTarget(null);
    setStatusTarget({ id: user._id, status: nextStatus });
  }

  async function handleConfirmRole() {
    if (!roleUser || !roleTarget || updating) return;

    const nextRole = roleTarget.role;
    setUpdating(true);

    try {
      const updated = await updateUserRole(roleUser._id, nextRole);
      setUsers((previous) =>
        previous.map((user) =>
          user._id === updated._id ? updated : user,
        ),
      );
      setRoleTarget(null);
      toast.success(
        `${updated.name || roleUser.name} is now ${USER_ROLE_LABELS[updated.role]}.`,
      );
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update user role.",
      );
    } finally {
      setUpdating(false);
    }
  }

  async function handleConfirmStatus() {
    if (!statusUser || !statusTarget || updating) return;

    const nextStatus = statusTarget.status;
    setUpdating(true);

    try {
      const updated = await updateUserStatus(statusUser._id, nextStatus);
      setUsers((previous) =>
        previous.map((user) =>
          user._id === updated._id ? updated : user,
        ),
      );
      setStatusTarget(null);
      toast.success(
        updated.status === "blocked"
          ? `${updated.name || statusUser.name} has been blocked.`
          : `${updated.name || statusUser.name} has been unblocked.`,
      );
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update user status.",
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View all registered users, update roles, and block or unblock
            accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading || refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Search + Filters */}
      <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_190px_190px_auto]">
          {/* Search */}
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search users by name or email..."
              aria-label="Search users by name or email"
              className={`${fieldClass} pl-10 pr-10`}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Role filter */}
          <div>
            <label htmlFor="admin-role-filter" className="sr-only">
              Filter by role
            </label>
            <select
              id="admin-role-filter"
              value={roleFilter}
              onChange={handleRoleFilterChange}
              className={`${fieldClass} cursor-pointer`}
            >
              <option value="">All Roles</option>
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {USER_ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div>
            <label htmlFor="admin-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="admin-status-filter"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className={`${fieldClass} cursor-pointer`}
            >
              <option value="">All Statuses</option>
              {USER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {USER_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          {/* Reset */}
          <button
            type="button"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={15} />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Error banner when old data is still on screen */}
      {error && users.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          <span className="flex items-center gap-2">
            <CircleAlert size={16} />
            {error}
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
          >
            Try again
          </button>
        </div>
      )}

      {/* Content */}
      <div className="mt-5">
        {loading ? (
          <TableSkeleton />
        ) : error && users.length === 0 ? (
          <LoadErrorState
            message={error}
            retrying={refreshing}
            onRetry={handleRefresh}
          />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            hasFilters={hasActiveFilters}
            onReset={handleResetFilters}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Avatar</th>
                    <th className="px-4 py-3.5 font-semibold">Name</th>
                    <th className="px-4 py-3.5 font-semibold">Email</th>
                    <th className="px-4 py-3.5 font-semibold">
                      Blood Group
                    </th>
                    <th className="px-4 py-3.5 font-semibold">District</th>
                    <th className="px-4 py-3.5 font-semibold">Upazila</th>
                    <th className="px-4 py-3.5 font-semibold">Role</th>
                    <th className="px-4 py-3.5 font-semibold">Status</th>
                    <th className="px-4 py-3.5 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {visibleUsers.map((user) => {
                    const ownUser = isOwnUser(user, adminEmail);
                    const blocked = user.status === "blocked";
                    const displayName = user.name || user.email;

                    return (
                      <tr
                        key={user._id}
                        className="align-top transition hover:bg-gray-50/70"
                      >
                        {/* Avatar */}
                        <td className="px-4 py-4">
                          <UserAvatar
                            name={displayName}
                            image={user.image}
                            size="sm"
                          />
                        </td>

                        {/* Name */}
                        <td className="px-4 py-4">
                          <p className="flex items-center gap-2 font-bold text-gray-900">
                            <span className="whitespace-nowrap">
                              {displayValue(user.name)}
                            </span>
                            {ownUser && (
                              <span className="inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-600">
                                You
                              </span>
                            )}
                          </p>
                        </td>

                        {/* Email */}
                        <td className="px-4 py-4">
                          <p className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-gray-500">
                            <Mail
                              size={13}
                              className="shrink-0 text-gray-400"
                            />
                            {displayValue(user.email)}
                          </p>
                        </td>

                        {/* Blood group */}
                        <td className="px-4 py-4">
                          {user.bloodGroup ? (
                            <span className="inline-flex min-w-12 items-center justify-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
                              {user.bloodGroup}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>

                        {/* District */}
                        <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-700">
                          {displayValue(user.district)}
                        </td>

                        {/* Upazila */}
                        <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-700">
                          {displayValue(user.upazila)}
                        </td>

                        {/* Role */}
                        <td className="px-4 py-4">
                          <span
                            className="inline-flex"
                            title={
                              ownUser
                                ? "You cannot change your own role"
                                : `Change role for ${displayName}`
                            }
                          >
                            <select
                              value={user.role}
                              disabled={ownUser}
                              onChange={(event) =>
                                handleRoleSelect(
                                  user,
                                  event.target.value as UserRole,
                                )
                              }
                              aria-label={
                                ownUser
                                  ? `Your role: ${USER_ROLE_LABELS[user.role]} (you cannot change your own role)`
                                  : `Change role for ${displayName}`
                              }
                              className={`cursor-pointer rounded-xl border-0 px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-60 ${
                                ROLE_SELECT_STYLES[user.role]
                              }`}
                            >
                              {USER_ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {USER_ROLE_LABELS[role]}
                                </option>
                              ))}
                            </select>
                          </span>

                          {ownUser && (
                            <p className="mt-1 text-[11px] text-gray-400">
                              You can&apos;t change your own role
                            </p>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4">
                          <StatusBadge status={user.status} />
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-4">
                          <div className="flex justify-end">
                            <span
                              className="inline-flex"
                              title={
                                ownUser
                                  ? "You cannot block or unblock your own account"
                                  : blocked
                                    ? `Unblock ${displayName}`
                                    : `Block ${displayName}`
                              }
                            >
                              <button
                                type="button"
                                onClick={() => handleStatusClick(user)}
                                disabled={ownUser}
                                aria-label={
                                  ownUser
                                    ? "You cannot block or unblock your own account"
                                    : blocked
                                      ? `Unblock ${displayName}`
                                      : `Block ${displayName}`
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:pointer-events-none disabled:opacity-40 ${
                                  blocked
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                    : "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                                }`}
                              >
                                {blocked ? (
                                  <UserCheck size={14} />
                                ) : (
                                  <UserX size={14} />
                                )}
                                {blocked ? "Unblock" : "Block"}
                              </button>
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:px-6">
              <p className="text-xs font-medium text-gray-500">
                Showing{" "}
                <span className="font-bold text-gray-700">
                  {startIndex + 1}–{startIndex + visibleUsers.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-gray-700">
                  {filteredUsers.length}
                </span>{" "}
                user{filteredUsers.length === 1 ? "" : "s"}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <span className="px-1 text-xs font-bold text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage >= totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Role change confirmation */}
      {roleUser && roleTarget && (
        <ConfirmDialog
          titleId="change-role-title"
          title="Change User Role?"
          description={
            <>
              Change{" "}
              <span className="font-bold text-gray-800">
                {roleUser.name || roleUser.email}
              </span>
              &apos;s role from{" "}
              <span className="font-bold text-gray-800">
                {USER_ROLE_LABELS[roleUser.role]}
              </span>{" "}
              to{" "}
              <span className="font-bold text-gray-800">
                {USER_ROLE_LABELS[roleTarget.role]}
              </span>
              ? The new role takes effect immediately.
            </>
          }
          confirmLabel="Change Role"
          loadingLabel="Updating..."
          icon={ShieldCheck}
          tone="primary"
          loading={updating}
          onCancel={() => {
            if (!updating) setRoleTarget(null);
          }}
          onConfirm={handleConfirmRole}
        />
      )}

      {/* Block / unblock confirmation */}
      {statusUser && statusTarget && (
        <ConfirmDialog
          titleId="change-status-title"
          title={
            statusTarget.status === "blocked" ? "Block User?" : "Unblock User?"
          }
          description={
            statusTarget.status === "blocked" ? (
              <>
                Are you sure you want to block{" "}
                <span className="font-bold text-gray-800">
                  {statusUser.name || statusUser.email}
                </span>
                ? They will not be able to create new donation requests.
                Existing donation requests will remain unchanged.
              </>
            ) : (
              <>
                Are you sure you want to unblock{" "}
                <span className="font-bold text-gray-800">
                  {statusUser.name || statusUser.email}
                </span>
                ? Their status will return to active and they can create
                donation requests again.
              </>
            )
          }
          confirmLabel={
            statusTarget.status === "blocked" ? "Block User" : "Unblock User"
          }
          loadingLabel={
            statusTarget.status === "blocked" ? "Blocking..." : "Unblocking..."
          }
          icon={statusTarget.status === "blocked" ? UserX : UserCheck}
          tone={statusTarget.status === "blocked" ? "danger" : "success"}
          loading={updating}
          onCancel={() => {
            if (!updating) setStatusTarget(null);
          }}
          onConfirm={handleConfirmStatus}
        />
      )}
    </div>
  );
}
