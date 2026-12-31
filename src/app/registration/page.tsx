"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  User,
  Mail,
  Lock,
  MapPin,
  Droplet,
  ImagePlus,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  ACCEPTED_IMAGE_ACCEPT,
  MAX_IMAGE_SIZE_MB,
  createImagePreview,
  revokeImagePreview,
  uploadImageToImgBB,
} from "@/lib/image";
import { ErrorMessage, FieldError } from "@/components/ui/messages";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

type FieldName =
  | "name"
  | "email"
  | "bloodGroup"
  | "district"
  | "upazila"
  | "password"
  | "confirmPassword";

type FieldErrors = Partial<Record<FieldName, string>>;

const baseInputClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 aria-invalid:border-red-400 aria-invalid:ring-red-100";

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  useEffect(() => {
    return () => {
      revokeImagePreview(avatarPreview);
    };
  }, [avatarPreview]);

  const avatarPreviewSrc = avatarPreview ?? avatar;

  function clearFieldError(field: FieldName) {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  }

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) {
      setAvatar(null);
      setAvatarPreview(null);
      return;
    }

    const input = e.currentTarget;
    const previousPreview = avatarPreview;
    const previousAvatar = avatar;

    setError(null);
    setAvatarPreview(createImagePreview(file));
    setAvatarUploading(true);

    try {
      const uploaded = await uploadImageToImgBB(file);
      setAvatar(uploaded.url);
      setAvatarPreview(uploaded.url);
      input.value = "";
      toast.success("Profile image uploaded successfully.");
    } catch (err) {
      setAvatar(previousAvatar);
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
    if (pending || avatarUploading) return;
    setError(null);

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    const bloodGroup = String(formData.get("bloodGroup") ?? "");
    const district = String(formData.get("district") ?? "");
    const upazila = String(formData.get("upazila") ?? "");

    const nextFieldErrors: FieldErrors = {};

    if (!name) {
      nextFieldErrors.name = "Full name is required.";
    } else if (name.length < 2) {
      nextFieldErrors.name = "Name must be at least 2 characters.";
    }

    if (!email) {
      nextFieldErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextFieldErrors.email = "Enter a valid email address.";
    }

    if (!bloodGroup) {
      nextFieldErrors.bloodGroup = "Please select your blood group.";
    }

    if (!district) {
      nextFieldErrors.district = "Please select your district.";
    }

    if (!upazila) {
      nextFieldErrors.upazila = "Please select your upazila.";
    }

    if (!password) {
      nextFieldErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextFieldErrors.password = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      nextFieldErrors.confirmPassword = "Please confirm your password.";
    } else if (password && password !== confirmPassword) {
      nextFieldErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setFieldErrors({});
    setPending(true);

    try {
      const { error: signUpError } = await authClient.signUp.email({
        name,
        email,
        password,
        image: avatar ?? undefined,
        bloodGroup,
        district,
        upazila,
      });

      if (signUpError) {
        setError(signUpError.message || "Account could not be created.");
        return;
      }

      toast.success("Account created! Welcome to LifeDrop.");
      router.push("/");
      router.refresh();
    } catch {
      setError(
        "We couldn't create your account right now. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-rose-50 via-white to-red-50 px-4 py-10">
      <div className="w-full max-w-xl rounded-3xl border border-rose-100 bg-white p-6 shadow-xl shadow-rose-100/50 sm:p-10">
        {/* Logo */}
        <Link href="/" className="mb-7 flex items-center justify-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-600 shadow-lg shadow-rose-200">
            <Droplet size={30} fill="white" color="white" />
          </div>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
              Life<span className="text-rose-600">Drop</span>
            </h1>
            <p className="text-[10px] font-semibold tracking-[3px] text-gray-400">
              BLOOD NETWORK
            </p>
          </div>
        </Link>

        {/* Heading */}
        <div className="mb-7 text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Create Your Account
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Join our community and become a life saver.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <fieldset
            disabled={pending}
            className="m-0 min-w-0 space-y-5 border-0 p-0"
          >
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "name-error" : undefined}
                  onChange={() => clearFieldError("name")}
                  className={baseInputClass}
                />
              </div>
              <FieldError id="name-error" message={fieldErrors.name} />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "email-error" : undefined
                  }
                  onChange={() => clearFieldError("email")}
                  className={baseInputClass}
                />
              </div>
              <FieldError id="email-error" message={fieldErrors.email} />
            </div>

            {/* Avatar */}
            <div>
              <label
                htmlFor="avatar"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Profile Avatar
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/50 p-4">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                  {avatarPreviewSrc ? (
                    <Image
                      src={avatarPreviewSrc}
                      alt="Selected avatar preview"
                      width={56}
                      height={56}
                      unoptimized
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-8 w-8 text-rose-500" />
                  )}
                  {avatarUploading && (
                    <span className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
                      <LoadingSpinner
                        size={18}
                        className="text-rose-600"
                        label="Uploading image"
                      />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <input
                    id="avatar"
                    type="file"
                    accept={ACCEPTED_IMAGE_ACCEPT}
                    onChange={handleAvatarChange}
                    disabled={pending || avatarUploading}
                    aria-busy={avatarUploading}
                    className="w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-100 file:px-3 file:py-2 file:font-medium file:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    {avatarUploading
                      ? "Uploading image to ImgBB..."
                      : `JPG, PNG, WEBP or GIF. Max ${MAX_IMAGE_SIZE_MB} MB.`}
                  </p>
                </div>
              </div>
            </div>

            {/* Blood Group */}
            <div>
              <label
                htmlFor="bloodGroup"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Blood Group
              </label>
              <div className="relative">
                <Droplet className="absolute left-3.5 top-3.5 h-4 w-4 text-rose-500" />
                <select
                  id="bloodGroup"
                  name="bloodGroup"
                  required
                  defaultValue=""
                  aria-invalid={Boolean(fieldErrors.bloodGroup)}
                  aria-describedby={
                    fieldErrors.bloodGroup ? "bloodGroup-error" : undefined
                  }
                  onChange={() => clearFieldError("bloodGroup")}
                  className={`${baseInputClass} appearance-none`}
                >
                  <option value="" disabled>
                    Select your blood group
                  </option>
                  <option>A+</option>
                  <option>A-</option>
                  <option>B+</option>
                  <option>B-</option>
                  <option>AB+</option>
                  <option>AB-</option>
                  <option>O+</option>
                  <option>O-</option>
                </select>
              </div>
              <FieldError
                id="bloodGroup-error"
                message={fieldErrors.bloodGroup}
              />
            </div>

            {/* District and Upazila */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="district"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  District
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <select
                    id="district"
                    name="district"
                    required
                    defaultValue=""
                    aria-invalid={Boolean(fieldErrors.district)}
                    aria-describedby={
                      fieldErrors.district ? "district-error" : undefined
                    }
                    onChange={() => clearFieldError("district")}
                    className={`${baseInputClass} appearance-none pr-3`}
                  >
                    <option value="" disabled>
                      Select district
                    </option>
                    <option>Dhaka</option>
                    <option>Narayanganj</option>
                    <option>Gazipur</option>
                    <option>Chattogram</option>
                    <option>Sylhet</option>
                    <option>Rajshahi</option>
                    <option>Khulna</option>
                    <option>Barishal</option>
                  </select>
                </div>
                <FieldError id="district-error" message={fieldErrors.district} />
              </div>

              <div>
                <label
                  htmlFor="upazila"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Upazila
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                  <select
                    id="upazila"
                    name="upazila"
                    required
                    defaultValue=""
                    aria-invalid={Boolean(fieldErrors.upazila)}
                    aria-describedby={
                      fieldErrors.upazila ? "upazila-error" : undefined
                    }
                    onChange={() => clearFieldError("upazila")}
                    className={`${baseInputClass} appearance-none pr-3`}
                  >
                    <option value="" disabled>
                      Select upazila
                    </option>
                    <option>Sonargaon</option>
                    <option>Rupganj</option>
                    <option>Araihazar</option>
                    <option>Bandar</option>
                    <option>Narayanganj Sadar</option>
                  </select>
                </div>
                <FieldError id="upazila-error" message={fieldErrors.upazila} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? "password-error" : undefined
                  }
                  onChange={() => clearFieldError("password")}
                  className={baseInputClass}
                />
              </div>
              <FieldError id="password-error" message={fieldErrors.password} />
              {!fieldErrors.password && (
                <p className="mt-1.5 text-xs text-gray-400">
                  Use at least 8 characters.
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={
                    fieldErrors.confirmPassword
                      ? "confirmPassword-error"
                      : undefined
                  }
                  onChange={() => clearFieldError("confirmPassword")}
                  className={baseInputClass}
                />
              </div>
              <FieldError
                id="confirmPassword-error"
                message={fieldErrors.confirmPassword}
              />
            </div>
          </fieldset>

          {/* Error */}
          {error && <ErrorMessage>{error}</ErrorMessage>}

          {/* Submit */}
          <button
            type="submit"
            disabled={pending || avatarUploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3.5 font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {avatarUploading ? (
              <>
                <LoadingSpinner size={19} />
                Uploading image...
              </>
            ) : pending ? (
              <>
                <LoadingSpinner size={19} />
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Login */}
        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-bold text-rose-600 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
