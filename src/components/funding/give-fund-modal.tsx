"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CircleAlert,
  CreditCard,
  HeartHandshake,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PRESET_AMOUNTS = [100, 500, 1000, 2000];

export default function GiveFundModal({ onClose }: { onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Allow closing the modal with the Escape key.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleAmountChange(value: string) {
    setAmount(value);
    if (error) setError("");
    if (notice) setNotice("");
  }

  function handleSelectPreset(value: number) {
    handleAmountChange(String(value));
  }

  // UI-only placeholder: no payment gateway is connected yet.
  function handleProceed(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const numericAmount = Number(amount);

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setNotice("");
      setError("Please enter or select a valid funding amount.");
      return;
    }

    setError("");
    setNotice(
      `Payment gateway is not connected yet. Your contribution of ৳${numericAmount.toLocaleString(
        "en-US",
      )} is ready for payment integration.`,
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="give-fund-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Give Fund dialog"
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-4 pr-10">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <HeartHandshake size={28} />
          </div>
          <div>
            <h2
              id="give-fund-title"
              className="text-xl font-extrabold text-gray-900"
            >
              Give Fund
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your contribution helps us save more lives.
            </p>
          </div>
        </div>

        <form onSubmit={handleProceed} className="mt-6 space-y-5" noValidate>
          {/* Funding Amount */}
          <div>
            <label
              htmlFor="funding-amount"
              className="mb-1.5 block text-sm font-bold text-gray-700"
            >
              Funding Amount
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-gray-400">
                ৳
              </span>
              <input
                id="funding-amount"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={amount}
                onChange={(event) => handleAmountChange(event.target.value)}
                placeholder="Enter amount"
                autoFocus
                className={cn(
                  "w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm font-semibold text-gray-800 outline-none transition placeholder:font-normal placeholder:text-gray-400 focus:ring-4",
                  error
                    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                    : "border-gray-200 focus:border-rose-500 focus:ring-rose-100",
                )}
              />
            </div>
            <p className="mt-1.5 text-xs text-gray-400">
              Enter the amount you would like to contribute.
            </p>
          </div>

          {/* Predefined amount options */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">
              Quick Select
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {PRESET_AMOUNTS.map((preset) => {
                const selected = amount === String(preset);

                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    aria-pressed={selected}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-sm font-bold transition",
                      selected
                        ? "border-rose-600 bg-rose-50 text-rose-600 ring-2 ring-rose-100"
                        : "border-gray-200 bg-white text-gray-600 hover:border-rose-200 hover:bg-rose-50/50 hover:text-rose-600",
                    )}
                  >
                    ৳{preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Validation error */}
          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600"
            >
              <CircleAlert size={17} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          {/* Placeholder message */}
          {notice && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800"
            >
              <Info size={17} className="mt-0.5 shrink-0" />
              {notice}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              <CreditCard size={17} />
              Proceed to Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
