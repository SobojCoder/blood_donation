"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  Heart,
  User,
  Mail,
  Lock,
  MapPin,
  Droplet,
  ImagePlus,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { fileToAvatarDataUrl } from "@/lib/image";

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setAvatar(null);
      return;
    }

    try {
      setAvatar(await fileToAvatarDataUrl(file));
    } catch (err) {
      setAvatar(null);
      e.target.value = "";
      toast.error(err instanceof Error ? err.message : "Could not read that image.");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    const bloodGroup = String(formData.get("bloodGroup") ?? "");
    const district = String(formData.get("district") ?? "");
    const upazila = String(formData.get("upazila") ?? "");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!bloodGroup || !district || !upazila) {
      setError("Please select your blood group, district, and upazila.");
      return;
    }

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
        toast.error(signUpError.message || "Account could not be created.");
        return;
      }

      toast.success("Account created! Welcome to LifeDrop.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="min-h-screen bg-rose-50 px-4 py-12">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-lg sm:p-10">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
            <Heart className="h-7 w-7 fill-red-600 text-red-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Create an Account
          </h1>

          <p className="mt-2 text-gray-500">
            Join our community and become a life saver.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>

          {/* Name */}
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold text-gray-700">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                id="name"
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="Enter your email"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Avatar */}
          <div>
            <label htmlFor="avatar" className="mb-2 block text-sm font-semibold text-gray-700">
              Profile Avatar
            </label>
            <div className="flex items-center gap-3 rounded-lg border border-dashed border-gray-300 p-4">
              {avatar ? (
                <Image
                  src={avatar}
                  alt="Selected avatar"
                  width={64}
                  height={64}
                  unoptimized
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <ImagePlus className="h-8 w-8 shrink-0 text-red-500" />
              )}
              <div>
                <input
                  id="avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="w-full text-sm text-gray-500 file:mr-3 file:rounded-md file:border-0 file:bg-red-50 file:px-3 file:py-2 file:font-medium file:text-red-600"
                />
                <p className="mt-1 text-xs text-gray-400">
                  Upload your profile picture
                </p>
              </div>
            </div>
          </div>

          {/* Blood Group */}
          <div>
            <label htmlFor="bloodGroup" className="mb-2 block text-sm font-semibold text-gray-700">
              Blood Group
            </label>
            <div className="relative">
              <Droplet className="absolute left-3 top-3.5 h-5 w-5 text-red-500" />
              <select
                id="bloodGroup"
                name="bloodGroup"
                required
                defaultValue=""
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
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
          </div>

          {/* District and Upazila */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="district" className="mb-2 block text-sm font-semibold text-gray-700">
                District
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <select
                  id="district"
                  name="district"
                  required
                  defaultValue=""
                  className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-3 outline-none focus:border-red-500"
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
            </div>

            <div>
              <label htmlFor="upazila" className="mb-2 block text-sm font-semibold text-gray-700">
                Upazila
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <select
                  id="upazila"
                  name="upazila"
                  required
                  defaultValue=""
                  className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-3 outline-none focus:border-red-500"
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
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-gray-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-gray-700">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Confirm your password"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {/* Register Button */}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-red-600 py-3.5 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Creating account..." : "Create Account"}
          </button>

        </form>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-red-600 hover:underline"
          >
            Login
          </Link>
        </p>

      </div>
    </section>
  );
}
