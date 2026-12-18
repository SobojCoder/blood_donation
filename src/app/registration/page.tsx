
import Link from "next/link";
import {
  Heart,
  User,
  Mail,
  Lock,
  MapPin,
  Droplet,
  ImagePlus,
} from "lucide-react";

export default function RegisterForm() {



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

        <form className="space-y-5">

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Avatar */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Profile Avatar
            </label>
            <div className="flex items-center gap-3 rounded-lg border border-dashed border-gray-300 p-4">
              <ImagePlus className="h-8 w-8 text-red-500" />
              <div>
                <input
                  type="file"
                  accept="image/*"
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
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Blood Group
            </label>
            <div className="relative">
              <Droplet className="absolute left-3 top-3.5 h-5 w-5 text-red-500" />
              <select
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
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                District
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <select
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
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Upazila
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <select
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
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <input
                type="password"
                placeholder="Confirm your password"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          {/* Register Button */}
          <button
            type="button"
            className="w-full rounded-lg bg-red-600 py-3.5 font-semibold text-white transition hover:bg-red-700"
          >
            Create Account
          </button>

        </form>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-red-600 hover:underline"
          >
            Login
          </Link>
        </p>

      </div>
    </section>
  );
}
