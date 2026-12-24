
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Droplet,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  getDonationRequests,
  type DonationRequest,
} from "@/lib/api/donation-requests";

const BLOOD_GROUPS = [
  "A+", "A-", "B+", "B-",
  "AB+", "AB-", "O+", "O-",
];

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

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDonationRequests({
        searchTerm,
        bloodGroup,
        district,
        upazila,
      });

      setRequests(data);
    } catch {
      setError("Failed to load donation requests.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch requests when search or filters change
  useEffect(() => {
    let active = true;

    const fetchRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDonationRequests({
          searchTerm,
          bloodGroup,
          district,
          upazila,
        });

        if (active) {
          setRequests(data);
        }
      } catch {
        if (active) {
          setError("Failed to load donation requests.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchRequests, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, bloodGroup, district, upazila]);

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm("");
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
  };

  const hasFilters =
    searchTerm || bloodGroup || district || upazila;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Blood Donation Requests
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Help save lives by responding to blood donation requests.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadRequests}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/dashboard/donor/create-donation-request"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              <Plus size={18} />
              Create Request
            </Link>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal size={20} className="text-rose-600" />
            <h2 className="text-lg font-bold text-gray-900">
              Search & Filter Requests
            </h2>
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by recipient, requester, hospital or location..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-rose-500 focus:bg-white focus:ring-2 focus:ring-rose-100"
            />
          </div>

          {/* Filters */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {/* Blood Group */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Blood Group
              </label>

              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            {/* District */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                District
              </label>

              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              >
                <option value="">All Districts</option>
                {DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Upazila */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Upazila
              </label>

              <input
                type="text"
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                placeholder="Enter upazila"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              />
            </div>

            {/* Reset */}
            <div className="flex items-end">
              <button
                onClick={resetFilters}
                disabled={!hasFilters}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X size={17} />
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        {!loading && !error && (
          <div className="mb-5 mt-8 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500">
              {requests.length} Donation Requests Found
            </p>

            {hasFilters && (
              <button
                onClick={resetFilters}
                className="text-sm font-semibold text-rose-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="py-24 text-center">
            <RefreshCw
              className="mx-auto animate-spin text-rose-600"
              size={30}
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading donation requests...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-10 rounded-2xl bg-red-50 p-8 text-center">
            <p className="font-semibold text-red-600">{error}</p>

            <button
              onClick={loadRequests}
              className="mt-4 rounded-lg bg-rose-600 px-5 py-2 text-sm font-bold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && requests.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <Droplet
              className="mx-auto text-rose-500"
              size={40}
            />

            <h2 className="mt-4 text-xl font-bold text-gray-800">
              No Donation Requests Found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {hasFilters
                ? "Try changing your search or filters."
                : "There are no donation requests available right now."}
            </p>

            {hasFilters && (
              <button
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {/* Donation Cards */}
        {!loading && !error && requests.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Blood Group */}
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50">
                    <Droplet size={30} className="text-rose-600" />
                  </div>

                  <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-extrabold text-rose-600">
                    {item.bloodGroup}
                  </span>
                </div>

                {/* Recipient */}
                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  {item.recipientName}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Requested by {item.requester}
                </p>

                {/* Details */}
                <div className="mt-5 space-y-3">
                  <div className="flex items-start gap-3 text-sm text-gray-600">
                    <MapPin
                      size={18}
                      className="mt-0.5 shrink-0 text-rose-500"
                    />

                    <div>
                      <p className="font-semibold text-gray-800">
                        {item.hospitalName}
                      </p>

                      <p>
                        {item.hospitalAddress}, {item.recipientUpazila},{" "}
                        {item.recipientDistrict}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <CalendarDays
                      size={18}
                      className="shrink-0 text-rose-500"
                    />

                    <p>
                      {new Date(item.donationDate).toLocaleDateString("en-GB")}
                      {" at "}
                      {item.donationTime}
                    </p>
                  </div>
                </div>

                {/* Message */}
                {item.requestMessage && (
                  <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
                    {item.requestMessage}
                  </p>
                )}

                {/* Status */}
                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-xs font-semibold uppercase text-gray-400">
                    Status
                  </span>

                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold capitalize text-amber-700">
                    {item.status}
                  </span>
                </div>

                {/* Contact */}
                <a
                  href={`mailto:${item.requesterEmail}`}
                  className="mt-4 block w-full rounded-xl bg-rose-600 py-3 text-center text-sm font-bold text-white transition hover:bg-rose-700"
                >
                  Contact Requester
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
