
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
  ArrowRight,
  ShieldCheck,
  Users,
  HeartPulse,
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
      toast.error(
        err instanceof Error ? err.message : "Could not read that image."
      );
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

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50/70 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-500 focus:bg-white focus:ring-4 focus:ring-rose-100";

  const selectClass =
    "w-full appearance-none rounded-xl border border-gray-200 bg-gray-50/70 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-rose-500 focus:bg-white focus:ring-4 focus:ring-rose-100";

 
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

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Name */}
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-semibold text-gray-700">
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
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">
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
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
            />
          </div>
        </div>

        {/* Avatar */}
        <div>
          <label htmlFor="avatar" className="mb-2 block text-sm font-semibold text-gray-700">
            Profile Avatar
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/50 p-4">
            {avatar ? (
              <Image
                src={avatar}
                alt="Selected avatar"
                width={56}
                height={56}
                unoptimized
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <ImagePlus className="h-8 w-8 text-rose-500" />
            )}

            <div className="flex-1">
              <input
                id="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-100 file:px-3 file:py-2 file:font-medium file:text-rose-600"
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
            <Droplet className="absolute left-3.5 top-3.5 h-4 w-4 text-rose-500" />
            <select
              id="bloodGroup"
              name="bloodGroup"
              required
              defaultValue=""
              className="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
            >
              <option value="" disabled>Select your blood group</option>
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
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="district" className="mb-2 block text-sm font-semibold text-gray-700">
              District
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <select
                id="district"
                name="district"
                required
                defaultValue=""
                className="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-3 outline-none focus:border-rose-500"
              >
                <option value="" disabled>Select district</option>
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
              <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <select
                id="upazila"
                name="upazila"
                required
                defaultValue=""
                className="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-3 outline-none focus:border-rose-500"
              >
                <option value="" disabled>Select upazila</option>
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
            <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Enter your password"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
            />
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-gray-700">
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
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-rose-600 py-3.5 font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 disabled:opacity-60"
        >
          {pending ? "Creating account..." : "Create Account"}
        </button>
      </form>

      {/* Login */}
      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-bold text-rose-600 hover:underline">
          Login
        </Link>
      </p>

    </div>
  </main>
);

}
