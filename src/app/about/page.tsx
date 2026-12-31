import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/info-page";

export const metadata: Metadata = {
  title: "About Us | LifeDrop",
  description:
    "Learn how LifeDrop connects blood donors with people who need blood donation support.",
};

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About LifeDrop"
      title="Connecting donors with people who need help"
      description="LifeDrop is a community blood donation platform built to make blood requests easier to share, respond to, and manage."
    >
      <InfoSection title="Our mission">
        <p>
          Every blood donation can make a life-saving difference. LifeDrop
          gives donors a simple way to discover pending requests, commit to
          donate, and coordinate with requesters, while giving requesters a
          clear place to post and track their needs.
        </p>
      </InfoSection>

      <InfoSection title="What you can do on LifeDrop">
        <ul className="list-disc space-y-2 pl-5">
          <li>Create a blood donation request with recipient and hospital details.</li>
          <li>Browse pending requests and respond when you are able to donate.</li>
          <li>Track your created requests and donation commitments in your dashboard.</li>
          <li>Update your donor profile and blood group information.</li>
          <li>Support the platform through secure funding contributions.</li>
        </ul>
      </InfoSection>

      <InfoSection title="A note on medical care">
        <p>
          LifeDrop helps coordinate communication between donors and
          requesters. It does not provide medical advice, blood testing, or
          emergency medical services. Always follow the guidance of qualified
          healthcare professionals and hospital staff.
        </p>
      </InfoSection>

      <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-6">
        <Link
          href="/donation-requests"
          className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          Browse Donation Requests
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50"
        >
          Contact Us
        </Link>
      </div>
    </InfoPage>
  );
}
