import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Bot,
  ClipboardPlus,
  Droplet,
  Heart,
  HeartHandshake,
  History,
  ListChecks,
  LogIn,
  UserCog,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type FeatureItem = {
  icon: LucideIcon;
  title: string;
  description: string;
  href?: string;
};

export const FEATURES: FeatureItem[] = [
  {
    icon: Droplet,
    title: "Donation Requests",
    description:
      "Browse pending blood donation requests and agree to donate to someone in need.",
    href: "/donation-requests",
  },
  {
    icon: ClipboardPlus,
    title: "Create Donation Request",
    description:
      "Post a request with recipient details, blood group, hospital, and donation date.",
    href: "/dashboard/donor/create-donation-request",
  },
  {
    icon: ListChecks,
    title: "My Donations",
    description:
      "Track requests you created and commitments you accepted, and update their status.",
    href: "/dashboard/donor/donations",
  },
  {
    icon: HeartHandshake,
    title: "Give Fund",
    description:
      "Support LifeDrop with a secure contribution through Stripe Checkout.",
    href: "/funding",
  },
  {
    icon: History,
    title: "My Funding History",
    description: "Review a record of your confirmed contributions to LifeDrop.",
    href: "/funding/history",
  },
  {
    icon: UserPlus,
    title: "Donor Registration",
    description:
      "Create your account with your blood group, district, upazila, and profile photo.",
    href: "/registration",
  },
  {
    icon: LogIn,
    title: "Secure Sign In",
    description:
      "Sign in to manage your donation requests, contributions, and profile.",
    href: "/sign-in",
  },
  {
    icon: UserCog,
    title: "Profile Management",
    description:
      "Keep your name, blood group, location, and profile photo up to date.",
    href: "/dashboard/donor/profile",
  },
  {
    icon: Bot,
    title: "AI Chat Assistant",
    description:
      "Ask questions about blood donation and LifeDrop in Bangla or English from the chat bubble on any page.",
  },
];

const cardClassName =
  "group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-rose-100 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0";

const linkCardClassName = cn(
  cardClassName,
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2",
);

type FeatureSectionProps = {
  features?: FeatureItem[];
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  description?: string;
  className?: string;
};

export function FeatureSection({
  features = FEATURES,
  id = "features",
  eyebrow = "Platform Features",
  title = (
    <>
      Tools to Help You <span className="text-rose-600">Save Lives</span>
    </>
  ),
  description = "Explore the features available on LifeDrop — from creating and responding to donation requests to secure funding and profile management.",
  className,
}: FeatureSectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "bg-gradient-to-b from-white via-rose-50/40 to-white px-4 py-20 sm:px-6 lg:px-8",
        className,
      )}
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-5 py-2 text-sm font-semibold text-rose-700">
            <Heart size={17} fill="currentColor" aria-hidden="true" />
            {eyebrow}
          </span>

          <h2
            id={headingId}
            className="mt-5 text-4xl font-bold tracking-tight text-gray-900 md:text-5xl"
          >
            {title}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
            {description}
          </p>

          <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-rose-600" />
        </div>

        {/* Feature Cards */}
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            if (feature.href) {
              return (
                <li key={feature.title} className="h-full">
                  <Link href={feature.href} className={linkCardClassName}>
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition group-hover:bg-rose-600 group-hover:text-white motion-reduce:transition-none">
                      <Icon size={26} aria-hidden="true" />
                    </span>

                    <h3 className="mt-5 text-xl font-bold text-gray-900">
                      {feature.title}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-7 text-gray-600">
                      {feature.description}
                    </p>

                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-rose-700">
                      Explore
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className="transition group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                      />
                    </span>
                  </Link>
                </li>
              );
            }

            const cardHeadingId = `${id}-feature-${index}`;

            return (
              <li key={feature.title} className="h-full">
                <article
                  aria-labelledby={cardHeadingId}
                  className={cardClassName}
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                    <Icon size={26} aria-hidden="true" />
                  </span>

                  <h3
                    id={cardHeadingId}
                    className="mt-5 text-xl font-bold text-gray-900"
                  >
                    {feature.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-7 text-gray-600">
                    {feature.description}
                  </p>

                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500">
                    Available from the chat bubble on any page
                  </span>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default function Feature() {
  return <FeatureSection />;
}
