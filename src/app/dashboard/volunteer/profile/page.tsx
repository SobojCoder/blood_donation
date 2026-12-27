"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Check,
  Droplet,
  ImagePlus,
  Mail,
  MapPin,
  Pencil,
  User,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import UserAvatar from "@/components/user-avatar";
import { fileToAvatarDataUrl } from "@/lib/image";
import { isDashboardRole, ROLE_META } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const DISTRICTS = [
  "Dhaka",
  "Narayanganj",
  "Gazipur",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
];
const UPAZILAS = [
  "Sonargaon",
  "Rupganj",
  "Araihazar",
  "Bandar",
  "Narayanganj Sadar",
];

const fieldClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-50 disabled:cursor-not-allowed disabled:border-gray-100 disabled:bg-gray-50 disabled:text-gray-500";

type ProfileForm = {
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  image: string | null;
};

function pickOption(value: string | null | undefined, options: string[]) {
  return value && options.includes(value) ? value : "";
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    bloodGroup: "",
    district: "",
    upazila: "",
    image: null,
  });

  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent("/profile")}`);
    }
  }, [isPending, user, router]);

  if (isPending || !user) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-rose-50 px-4">
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <span className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
            <Droplet size={28} />
          </span>
          <p className="text-sm font-medium">Loading your profile...</p>
        </div>
      </section>
    );
  }

  const shown: ProfileForm = editing
    ? form
    : {
        name: user.name ?? "",
        bloodGroup: pickOption(user.bloodGroup, BLOOD_GROUPS),
        district: pickOption(user.district, DISTRICTS),
        upazila: pickOption(user.upazila, UPAZILAS),
        image: user.image ?? null,
      };

  const roleLabel = isDashboardRole(user.role)
    ? ROLE_META[user.role].label
    : "Member";

  function startEditing() {
    setError(null);
    setForm({ ...shown });
    setEditing(true);
  }

  function cancelEditing() {
    setError(null);
    setEditing(false);
  }

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      e.target.value = "";
      toast.error(
        err instanceof Error ? err.message : "Could not read that image."
      );
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;

    const name = form.name.trim();
    if (!name) {
      setError("Full name is required.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const { error: updateError } = await authClient.updateUser({
        name,
        image: form.image ?? undefined,
        bloodGroup: form.bloodGroup || undefined,
        district: form.district || undefined,
        upazila: form.upazila || undefined,
      });

      if (updateError) {
        toast.error(updateError.message || "Could not save your profile.");
        return;
      }

      await refetch();
      toast.success("Profile updated successfully.");
      setEditing(false);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-red-50 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <div className="overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-xl shadow-rose-100/50">

          {/* Header */}
          <div className="relative overflow-hidden bg-gradient-to-br from-rose-600 via-rose-500 to-red-500 p-6 text-white sm:p-8">
            <div
              aria-hidden
              className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <UserAvatar
                name={shown.name || user.name}
                image={shown.image}
                size="lg"
                className="h-20 w-20 text-2xl ring-4 ring-white/30"
              />

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
                  My profile
                </p>
                <h1 className="truncate text-2xl font-extrabold sm:text-3xl">
                  {user.name}
                </h1>
                <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                  {roleLabel}
                </span>
              </div>

              {!editing && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-rose-600 shadow-lg shadow-rose-900/10 transition hover:bg-rose-50"
                >
                  <Pencil size={16} />
                  Edit profile
                </button>
              )}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
            <fieldset disabled={!editing} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={shown.name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Enter your full name"
                      className={cn(fieldClass, "pl-11")}
                    />
                  </div>
                </div>

                {/* Email (never editable) */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="email"
                      type="email"
                      value={user.email}
                      readOnly
                      aria-readonly="true"
                      className="w-full cursor-not-allowed rounded-xl border border-gray-100 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-500 outline-none"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    Email cannot be changed.
                  </p>
                </div>
              </div>

              {/* Avatar */}
              <div>
                <label
                  htmlFor="avatar"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Profile Avatar
                </label>
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-gray-200 p-4">
                  <ImagePlus
                    size={26}
                    className="shrink-0 text-rose-500"
                  />
                  <div className="min-w-0 flex-1">
                    <input
                      id="avatar"
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="w-full max-w-xs text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-2 file:font-semibold file:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    <p className="mt-1 text-xs text-gray-400">
                      {editing
                        ? "Choose a new picture (max 5 MB)."
                        : "Click Edit profile to change your details."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Blood group, district, upazila */}
              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="bloodGroup"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Blood Group
                  </label>
                  <div className="relative">
                    <Droplet
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500"
                    />
                    <select
                      id="bloodGroup"
                      required
                      value={shown.bloodGroup}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          bloodGroup: e.target.value,
                        }))
                      }
                      className={cn(fieldClass, "appearance-none pl-11")}
                    >
                      <option value="" disabled>
                        Select
                      </option>
                      {BLOOD_GROUPS.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="district"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    District
                  </label>
                  <div className="relative">
                    <MapPin
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <select
                      id="district"
                      required
                      value={shown.district}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                      className={cn(fieldClass, "appearance-none pl-11")}
                    >
                      <option value="" disabled>
                        Select
                      </option>
                      {DISTRICTS.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="upazila"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Upazila
                  </label>
                  <div className="relative">
                    <MapPin
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <select
                      id="upazila"
                      required
                      value={shown.upazila}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          upazila: e.target.value,
                        }))
                      }
                      className={cn(fieldClass, "appearance-none pl-11")}
                    >
                      <option value="" disabled>
                        Select
                      </option>
                      {UPAZILAS.map((upazila) => (
                        <option key={upazila} value={upazila}>
                          {upazila}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </fieldset>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {editing && (
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
                >
                  <X size={16} />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Check size={16} />
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
