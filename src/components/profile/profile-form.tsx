"use client";

import {
  useEffect,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type FormEvent,
} from "react";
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
import {
  ACCEPTED_IMAGE_ACCEPT,
  MAX_IMAGE_SIZE_MB,
  createImagePreview,
  revokeImagePreview,
  uploadImageToImgBB,
} from "@/lib/image";
import {
  isDashboardRole,
  PROFILE_THEMES,
  ROLE_META,
  type DashboardRole,
} from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { ErrorMessage, FieldError, SuccessMessage } from "@/components/ui/messages";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ProfileSkeleton } from "@/components/ui/skeleton";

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
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[var(--profile-primary)] focus:ring-4 focus:ring-[var(--profile-soft-strong)] disabled:cursor-not-allowed disabled:border-gray-100 disabled:bg-gray-50 disabled:text-gray-500 aria-invalid:border-red-400 aria-invalid:ring-red-100";

type ProfileFormValues = {
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  image: string | null;
};

type ProfileFieldErrors = Partial<
  Record<"name" | "bloodGroup" | "district" | "upazila", string>
>;

function pickOption(value: string | null | undefined, options: string[]) {
  return value && options.includes(value) ? value : "";
}

export default function ProfileForm({ role }: { role: DashboardRole }) {
  const router = useRouter();
  const profilePath = `/dashboard/${role}/profile`;
  const { data: session, isPending, refetch } = authClient.useSession();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [form, setForm] = useState<ProfileFormValues>({
    name: "",
    bloodGroup: "",
    district: "",
    upazila: "",
    image: null,
  });

  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(profilePath)}`);
    }
  }, [isPending, user, router, profilePath]);

  useEffect(() => {
    return () => {
      revokeImagePreview(avatarPreview);
    };
  }, [avatarPreview]);

  const themeRole = isDashboardRole(user?.role) ? user.role : role;
  const theme = PROFILE_THEMES[themeRole];
  const themeVars = {
    "--profile-primary": theme.primary,
    "--profile-primary-hover": theme.primaryHover,
    "--profile-soft": theme.soft,
    "--profile-soft-strong": theme.softStrong,
    "--profile-border": theme.border,
    "--profile-text": theme.text,
    "--profile-shadow": theme.shadow,
  } as CSSProperties;

  if (isPending || !user) {
    return (
      <div className="mx-auto max-w-3xl">
        <ProfileSkeleton label="Loading your profile..." />
      </div>
    );
  }

  const shown: ProfileFormValues = editing
    ? form
    : {
        name: user.name ?? "",
        bloodGroup: pickOption(user.bloodGroup, BLOOD_GROUPS),
        district: pickOption(user.district, DISTRICTS),
        upazila: pickOption(user.upazila, UPAZILAS),
        image: user.image ?? null,
      };

  const avatarSrc = editing ? (avatarPreview ?? shown.image) : user.image ?? null;

  const roleLabel = isDashboardRole(user.role)
    ? ROLE_META[user.role].label
    : "Member";

  function clearFieldError(field: keyof ProfileFieldErrors) {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  }

  function startEditing() {
    setError(null);
    setSuccess(null);
    setAvatarSuccess(null);
    setAvatarPreview(null);
    setFieldErrors({});
    setForm({ ...shown });
    setEditing(true);
  }

  function cancelEditing() {
    if (saving || avatarUploading) return;
    setError(null);
    setAvatarSuccess(null);
    setAvatarPreview(null);
    setFieldErrors({});
    setEditing(false);
  }

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const input = e.currentTarget;
    const previousPreview = avatarPreview;

    setError(null);
    setAvatarSuccess(null);
    setAvatarPreview(createImagePreview(file));
    setAvatarUploading(true);

    try {
      const uploaded = await uploadImageToImgBB(file);
      setForm((previous) => ({ ...previous, image: uploaded.url }));
      setAvatarPreview(uploaded.url);
      input.value = "";
      setAvatarSuccess("Image uploaded successfully.");
      toast.success("Profile image uploaded successfully.");
    } catch (err) {
      setAvatarPreview(previousPreview);
      input.value = "";
      const message =
        err instanceof Error ? err.message : "Could not upload that image.";
      setError(message);
      toast.error(message);
    } finally {
      setAvatarUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing || saving || avatarUploading) return;

    const nextFieldErrors: ProfileFieldErrors = {};

    if (!form.name.trim()) {
      nextFieldErrors.name = "Full name is required.";
    }
    if (!form.bloodGroup) {
      nextFieldErrors.bloodGroup = "Please select your blood group.";
    }
    if (!form.district) {
      nextFieldErrors.district = "Please select your district.";
    }
    if (!form.upazila) {
      nextFieldErrors.upazila = "Please select your upazila.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError("Please fix the highlighted fields before saving.");
      return;
    }

    const name = form.name.trim();
    setFieldErrors({});
    setError(null);
    setSuccess(null);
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
        setError(updateError.message || "Could not save your profile.");
        return;
      }

      await refetch();
      setSuccess("Profile updated successfully.");
      toast.success("Profile updated successfully.");
      setEditing(false);
    } catch {
      setError(
        "We couldn't save your profile right now. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      style={{
        ...themeVars,
        backgroundImage: `linear-gradient(135deg, ${theme.pageFrom} 0%, #ffffff 50%, ${theme.pageTo} 100%)`,
      }}
      className="px-4 py-10 sm:py-14 -mx-4 sm:mx-0 sm:rounded-3xl lg:-mx-8 lg:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <div
          className="overflow-hidden rounded-3xl border bg-white"
          style={{
            borderColor: theme.border,
            boxShadow: `0 20px 45px -22px ${theme.shadow}`,
          }}
        >
          {/* Header */}
          <div
            className="relative overflow-hidden p-6 text-white sm:p-8"
            style={{
              backgroundImage: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.primaryHover} 100%)`,
            }}
          >
            <div
              aria-hidden
              className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative w-fit shrink-0">
                <UserAvatar
                  name={shown.name || user.name}
                  image={avatarSrc}
                  size="lg"
                  className="h-20 w-20 text-2xl ring-4 ring-white/30"
                />
                {avatarUploading && (
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70 text-[var(--profile-primary)]">
                    <LoadingSpinner
                      size={22}
                      label="Uploading image"
                    />
                  </span>
                )}
              </div>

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
                  disabled={saving}
                  className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[var(--profile-primary)] transition hover:bg-[var(--profile-soft)] disabled:opacity-60"
                  style={{ boxShadow: `0 10px 20px -10px ${theme.shadow}` }}
                >
                  <Pencil size={16} />
                  Edit profile
                </button>
              )}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8" noValidate>
            <fieldset
              disabled={!editing || saving || avatarUploading}
              className="m-0 min-w-0 space-y-5 border-0 p-0"
            >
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
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--profile-primary)]"
                    />
                    <input
                      id="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={shown.name}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? "name-error" : undefined}
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          name: event.target.value,
                        }));
                        clearFieldError("name");
                      }}
                      placeholder="Enter your full name"
                      className={cn(fieldClass, "pl-11")}
                    />
                  </div>
                  <FieldError id="name-error" message={fieldErrors.name} />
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
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--profile-primary)]"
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
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-[var(--profile-border)] bg-[var(--profile-soft)]/60 p-4">
                  <ImagePlus
                    size={26}
                    className="shrink-0 text-[var(--profile-primary)]"
                  />
                  <div className="min-w-0 flex-1">
                    <input
                      id="avatar"
                      type="file"
                      accept={ACCEPTED_IMAGE_ACCEPT}
                      onChange={handleAvatarChange}
                      disabled={!editing || saving || avatarUploading}
                      aria-busy={avatarUploading}
                      className="w-full max-w-xs text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--profile-soft-strong)] file:px-3 file:py-2 file:font-semibold file:text-[var(--profile-primary)] disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    {avatarUploading ? (
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--profile-primary)]">
                        <LoadingSpinner size={13} />
                        Uploading image to ImgBB...
                      </p>
                    ) : avatarSuccess && editing ? (
                      <p className="mt-1 text-xs font-semibold text-emerald-600">
                        {avatarSuccess}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-gray-400">
                        {editing
                          ? `Choose a new picture (JPG, PNG, WEBP or GIF, max ${MAX_IMAGE_SIZE_MB} MB).`
                          : "Click Edit profile to change your details."}
                      </p>
                    )}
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
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--profile-primary)]"
                    />
                    <select
                      id="bloodGroup"
                      required
                      value={shown.bloodGroup}
                      aria-invalid={Boolean(fieldErrors.bloodGroup)}
                      aria-describedby={
                        fieldErrors.bloodGroup ? "bloodGroup-error" : undefined
                      }
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          bloodGroup: event.target.value,
                        }));
                        clearFieldError("bloodGroup");
                      }}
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
                  <FieldError
                    id="bloodGroup-error"
                    message={fieldErrors.bloodGroup}
                  />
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
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--profile-primary)]"
                    />
                    <select
                      id="district"
                      required
                      value={shown.district}
                      aria-invalid={Boolean(fieldErrors.district)}
                      aria-describedby={
                        fieldErrors.district ? "district-error" : undefined
                      }
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          district: event.target.value,
                        }));
                        clearFieldError("district");
                      }}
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
                  <FieldError
                    id="district-error"
                    message={fieldErrors.district}
                  />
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
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--profile-primary)]"
                    />
                    <select
                      id="upazila"
                      required
                      value={shown.upazila}
                      aria-invalid={Boolean(fieldErrors.upazila)}
                      aria-describedby={
                        fieldErrors.upazila ? "upazila-error" : undefined
                      }
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          upazila: event.target.value,
                        }));
                        clearFieldError("upazila");
                      }}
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
                  <FieldError id="upazila-error" message={fieldErrors.upazila} />
                </div>
              </div>
            </fieldset>

            {success && !editing && (
              <SuccessMessage onDismiss={() => setSuccess(null)}>
                {success}
              </SuccessMessage>
            )}

            {error && <ErrorMessage>{error}</ErrorMessage>}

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
                  disabled={saving || avatarUploading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--profile-primary)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[var(--profile-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ boxShadow: `0 12px 24px -12px ${theme.shadow}` }}
                >
                  {avatarUploading ? (
                    <>
                      <LoadingSpinner size={16} />
                      Uploading image...
                    </>
                  ) : saving ? (
                    <>
                      <LoadingSpinner size={16} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      Save changes
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
