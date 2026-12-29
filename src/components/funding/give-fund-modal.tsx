"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { CreditCard, HeartHandshake, X } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import {
  createFundingSession,
  formatFundingAmount,
  FundingApiError,
  FUNDING_CURRENCY,
  MAX_FUNDING_AMOUNT,
  MIN_FUNDING_AMOUNT,
} from "@/lib/funding/funding";
import { cn } from "@/lib/utils";
import { ErrorMessage, FieldError } from "@/components/ui/messages";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

const PRESET_AMOUNTS = [10, 25, 50, 100];

export default function GiveFundModal({ onClose }: { onClose: () => void }) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [amount, setAmount] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Allow closing the modal with the Escape key unless a redirect is pending.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, submitting]);

  function handleAmountChange(value: string) {
    setAmount(value);
    if (fieldError) setFieldError("");
    if (submitError) setSubmitError("");
    if (errorStatus !== null) setErrorStatus(null);
  }

  function handleSelectPreset(value: number) {
    handleAmountChange(String(value));
  }

  function handleClose() {
    if (!submitting) onClose();
  }

  async function handleProceed(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || sessionPending) return;

    setFieldError("");
    setSubmitError("");
    setErrorStatus(null);

    const trimmedAmount = amount.trim();
    const numericAmount = Number(trimmedAmount);

    if (!trimmedAmount || !Number.isSafeInteger(numericAmount)) {
      setFieldError("Enter a valid amount in whole US dollars.");
      return;
    }

    if (numericAmount < MIN_FUNDING_AMOUNT) {
      setFieldError(
        `The minimum contribution is ${formatFundingAmount(MIN_FUNDING_AMOUNT)}.`,
      );
      return;
    }

    if (numericAmount > MAX_FUNDING_AMOUNT) {
      setFieldError(
        `The maximum contribution is ${formatFundingAmount(MAX_FUNDING_AMOUNT)}.`,
      );
      return;
    }

    if (!session?.user) {
      setErrorStatus(401);
      setSubmitError(
        "Please sign in to your account before making a contribution.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const { url } = await createFundingSession(numericAmount);
      window.location.assign(url);
    } catch (error) {
      setSubmitting(false);
      setErrorStatus(error instanceof FundingApiError ? error.status : null);
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to initialize payment. Please try again.",
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={handleClose}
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
          onClick={handleClose}
          disabled={submitting}
          aria-label="Close Give Fund dialog"
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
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
          <fieldset
            disabled={submitting}
            className="m-0 min-w-0 space-y-5 border-0 p-0"
          >
            {/* Funding Amount */}
            <div>
              <label
                htmlFor="funding-amount"
                className="mb-1.5 block text-sm font-bold text-gray-700"
              >
                Funding Amount ({FUNDING_CURRENCY})
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-gray-400">
                  $
                </span>
                <input
                  id="funding-amount"
                  type="number"
                  inputMode="numeric"
                  min={MIN_FUNDING_AMOUNT}
                  max={MAX_FUNDING_AMOUNT}
                  step={1}
                  value={amount}
                  onChange={(event) => handleAmountChange(event.target.value)}
                  placeholder="Enter amount"
                  autoFocus
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={
                    fieldError ? "funding-amount-error" : "funding-amount-hint"
                  }
                  className={cn(
                    "w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm font-semibold text-gray-800 outline-none transition placeholder:font-normal placeholder:text-gray-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-gray-50",
                    fieldError
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-gray-200 focus:border-rose-500 focus:ring-rose-100",
                  )}
                />
              </div>
              <FieldError id="funding-amount-error" message={fieldError} />
              {!fieldError && (
                <p
                  id="funding-amount-hint"
                  className="mt-1.5 text-xs text-gray-400"
                >
                  Enter a whole amount in USD (minimum{" "}
                  {formatFundingAmount(MIN_FUNDING_AMOUNT)}).
                </p>
              )}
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
                      disabled={submitting}
                      aria-pressed={selected}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60",
                        selected
                          ? "border-rose-600 bg-rose-50 text-rose-600 ring-2 ring-rose-100"
                          : "border-gray-200 bg-white text-gray-600 hover:border-rose-200 hover:bg-rose-50/50 hover:text-rose-600",
                      )}
                    >
                      {formatFundingAmount(preset)}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-gray-500">
              Payments are securely processed by Stripe in US Dollars (USD).
            </p>
          </fieldset>

          {submitError && (
            <ErrorMessage
              onDismiss={submitting ? undefined : () => setSubmitError("")}
            >
              <span>{submitError}</span>
              {errorStatus === 401 && (
                <Link
                  href="/sign-in?callbackUrl=%2Ffunding"
                  className="mt-2 inline-flex font-bold text-red-700 underline underline-offset-2 hover:text-red-800"
                >
                  Go to sign in
                </Link>
              )}
            </ErrorMessage>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || sessionPending}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoadingSpinner size={17} />
                  Redirecting...
                </>
              ) : sessionPending ? (
                <>
                  <LoadingSpinner size={17} />
                  Checking session...
                </>
              ) : (
                <>
                  <CreditCard size={17} />
                  Proceed to Payment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
