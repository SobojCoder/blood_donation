import Link from "next/link";
import { ArrowLeft, XCircle } from "lucide-react";

export default function FundingCancelPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
            <XCircle size={28} />
          </span>

          <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
            Checkout cancelled
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Your funding checkout was cancelled and you have not been charged.
            No funding record was marked as paid.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/funding"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              <ArrowLeft size={16} />
              Back to Funding
            </Link>

            <Link
              href="/funding/history"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
            >
              My Funding History
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
