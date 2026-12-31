import type { ReactNode } from "react";

export function InfoPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-white px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="rounded-3xl border border-rose-100 bg-white p-7 shadow-sm sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-rose-700">
            {eyebrow}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-gray-600">
            {description}
          </p>
        </header>

        <div className="mt-6 space-y-5 rounded-3xl border border-gray-100 bg-white p-7 shadow-sm sm:p-10">
          {children}
        </div>
      </div>
    </main>
  );
}

export function InfoSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-xl font-extrabold text-gray-900">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-7 text-gray-600">
        {children}
      </div>
    </section>
  );
}
