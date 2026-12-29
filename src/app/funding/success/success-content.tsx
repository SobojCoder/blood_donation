"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, CheckCircle2, Clock, XCircle } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/messages";
import {
  formatFundingAmount,
  formatFundingDate,
  FundingApiError,
  getFundingStatus,
  type FundingPaymentStatus,
  type FundingStatusData,
} from "@/lib/funding/funding";

const POLL_INTERVAL_MS = 3000;

const primaryLinkClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700";
const secondaryLinkClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50";

export default function FundingSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const userEmail = session?.user?.email;

  const [status, setStatus] = useState<FundingPaymentStatus | null>(null);
  const [payment, setPayment] = useState<FundingStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!sessionId || !userEmail) {
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function checkStatus() {
      try {
        const data = await getFundingStatus(sessionId);

        if (cancelled) return;

        setPayment(data);
        setStatus(data.status);
        setError("");
        setErrorStatus(null);
        setLoading(false);

        if (data.status === "pending") {
          timer = setTimeout(checkStatus, POLL_INTERVAL_MS);
        }
      } catch (statusError) {
        if (cancelled) return;

        setLoading(false);
        setError(
          statusError instanceof Error
            ? statusError.message
            : "Unable to verify your payment status.",
        );
        setErrorStatus(
          statusError instanceof FundingApiError ? statusError.status : null,
        );
      }
    }

    checkStatus();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, userEmail, sessionPending, reloadKey]);

  function handleRetry() {
    setError("");
    setErrorStatus(null);
    setLoading(true);
    setReloadKey((key) => key + 1);
  }

  const signInHref = `/sign-in?callbackUrl=${encodeURIComponent(
    `/funding/success?session_id=${sessionId}`,
  )}`;

  let content: ReactNode;

  if (!sessionId) {
    content = (
      <StatusCard
        icon={<XCircle size={28} />}
        iconClassName="bg-red-50 text-red-600"
        title="Missing payment reference"
        description="This page needs a Stripe Checkout Session reference to verify your payment. Please check your funding history or return to the Funding page."
      >
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/funding" className={primaryLinkClass}>
            Back to Funding
          </Link>
          <Link href="/funding/history" className={secondaryLinkClass}>
            My Funding History
          </Link>
        </div>
      </StatusCard>
    );
  } else if (sessionPending) {
    content = (
      <StatusCard
        icon={<LoadingSpinner size={28} />}
        iconClassName="bg-rose-50 text-rose-600"
        title="Checking your session..."
        description="Please wait while we verify your account."
      />
    );
  } else if (!userEmail) {
    content = (
      <StatusCard
        icon={<XCircle size={28} />}
        iconClassName="bg-amber-50 text-amber-600"
        title="Sign in to verify your payment"
        description="We could not find an active session in this browser. Sign in with the account you used at checkout to verify your payment status."
      >
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={signInHref} className={primaryLinkClass}>
            Sign in
          </Link>
          <Link href="/funding" className={secondaryLinkClass}>
            Back to Funding
          </Link>
        </div>
      </StatusCard>
    );
  } else if (loading) {
    content = (
      <StatusCard
        icon={<LoadingSpinner size={28} />}
        iconClassName="bg-rose-50 text-rose-600"
        title="Verifying your payment..."
        description="Please wait while we check your payment status with our server."
      />
    );
  } else if (error) {
    content = (
      <StatusCard
        icon={<XCircle size={28} />}
        iconClassName="bg-red-50 text-red-600"
        title="Unable to verify payment"
        description="We could not check the status of this payment right now."
      >
        <ErrorMessage className="mt-5 text-left">{error}</ErrorMessage>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleRetry}
            className={primaryLinkClass}
          >
            Try Again
          </button>
          {errorStatus === 401 ? (
            <Link href={signInHref} className={secondaryLinkClass}>
              Sign in
            </Link>
          ) : (
            <Link href="/funding" className={secondaryLinkClass}>
              Back to Funding
            </Link>
          )}
        </div>
      </StatusCard>
    );
  } else if (status === "paid" && payment) {
    content = (
      <StatusCard
        icon={<CheckCircle2 size={28} />}
        iconClassName="bg-emerald-50 text-emerald-600"
        title="Thank you for your contribution!"
        description="Your payment has been confirmed and your funding record is now active."
      >
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 text-left">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-gray-500">
              Contribution Amount
            </span>
            <span className="text-xl font-extrabold text-emerald-700">
              {formatFundingAmount(payment.amount, payment.currency)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-gray-500">
              Confirmed On
            </span>
            <span className="text-sm font-bold text-gray-800">
              {formatFundingDate(payment.paidAt)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/funding/history" className={primaryLinkClass}>
            View My Funding History
          </Link>
          <Link href="/funding" className={secondaryLinkClass}>
            <ArrowLeft size={16} />
            Back to Funding
          </Link>
        </div>
      </StatusCard>
    );
  } else if (status === "pending") {
    content = (
      <StatusCard
        icon={<LoadingSpinner size={28} />}
        iconClassName="bg-amber-50 text-amber-600"
        title="Waiting for payment confirmation"
        description="Your payment is being processed. This page updates automatically once Stripe confirms your payment."
      >
        {payment && (
          <div className="mt-5 rounded-2xl border border-gray-100 bg-gray-50/70 p-4 text-sm font-semibold text-gray-600">
            Contribution:{" "}
            <span className="font-extrabold text-gray-900">
              {formatFundingAmount(payment.amount, payment.currency)}
            </span>
          </div>
        )}

        <p className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-gray-400">
          <Clock size={14} />
          This can take a few moments after checkout.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/funding/history" className={secondaryLinkClass}>
            My Funding History
          </Link>
          <Link href="/funding" className={secondaryLinkClass}>
            Back to Funding
          </Link>
        </div>
      </StatusCard>
    );
  } else if (status === "failed" || status === "cancelled") {
    content = (
      <StatusCard
        icon={<XCircle size={28} />}
        iconClassName="bg-red-50 text-red-600"
        title={
          status === "cancelled"
            ? "Checkout session expired"
            : "Payment failed"
        }
        description={
          status === "cancelled"
            ? "This checkout session expired or was cancelled before payment was completed. You have not been charged by this checkout session."
            : "Your payment could not be completed. No funding record was marked as paid."
        }
      >
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/funding" className={primaryLinkClass}>
            Back to Funding
          </Link>
          <Link href="/funding/history" className={secondaryLinkClass}>
            My Funding History
          </Link>
        </div>
      </StatusCard>
    );
  } else {
    content = (
      <StatusCard
        icon={<LoadingSpinner size={28} />}
        iconClassName="bg-amber-50 text-amber-600"
        title="Waiting for payment confirmation"
        description="Your payment status is still being processed. Please check again in a moment."
      />
    );
  }

  return <div className="mx-auto max-w-2xl">{content}</div>;
}

function StatusCard({
  icon,
  iconClassName,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  iconClassName: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-10">
      <span
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${iconClassName}`}
      >
        {icon}
      </span>

      <h1 className="mt-5 text-2xl font-extrabold text-gray-900">{title}</h1>

      <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
        {description}
      </p>

      {children}
    </div>
  );
}
