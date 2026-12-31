import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | LifeDrop",
  description: "Answers to common questions about using LifeDrop.",
};

const FAQS = [
  {
    question: "How do I create a blood donation request?",
    answer:
      "Sign in to your account, open Create Donation Request from your dashboard, and fill in the recipient, hospital, blood group, and donation date details. Your request is saved to your account and appears in the public pending requests list.",
  },
  {
    question: "How do I respond to a donation request?",
    answer:
      "Open the Donation Requests page, select View Details on a pending request, and confirm that you can donate. You cannot respond to your own request, and a request can only be accepted by one donor at a time.",
  },
  {
    question: "How do I cancel my commitment to donate?",
    answer:
      "Go to My Donations or your donor dashboard and choose Cancel Commitment on an in-progress request. The request returns to pending so another donor can respond.",
  },
  {
    question: "How do I edit or delete my request?",
    answer:
      "Open My Donations or My Donation Requests in your dashboard. You can view and edit requests you created. Deleting a request is permanent, so you will be asked to confirm first.",
  },
  {
    question: "Who can manage users and all requests?",
    answer:
      "Administrators can manage user roles and account status, view and update any donation request, and delete requests. Volunteers can view all requests and update statuses only where the request rules allow it. Donors manage their own requests and donation commitments.",
  },
  {
    question: "How do I update my profile?",
    answer:
      "Open Profile from the account menu or your dashboard sidebar. You can edit your name, blood group, district, upazila, and profile photo. Your email address is read-only.",
  },
  {
    question: "How do I contact the LifeDrop team?",
    answer:
      "Use the contact form on the Contact Us page. Your message is submitted securely and stored so the team can follow up with you.",
  },
];

export default function FaqPage() {
  return (
    <InfoPage
      eyebrow="Help Center"
      title="Frequently Asked Questions"
      description="Quick answers about donation requests, donor actions, accounts, and funding."
    >
      <div className="space-y-3">
        {FAQS.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-gray-100 bg-gray-50/60 p-4 open:bg-white"
          >
            <summary className="cursor-pointer list-none text-sm font-bold text-gray-900 marker:hidden">
              {item.question}
            </summary>
            <p className="mt-3 text-sm leading-7 text-gray-600">{item.answer}</p>
          </details>
        ))}
      </div>

      <InfoSection title="Still need help?">
        <p>
          Send us a message and we will get back to you.{" "}
          <Link
            href="/contact"
            className="font-bold text-rose-600 hover:text-rose-700"
          >
            Go to Contact Us
          </Link>
          .
        </p>
      </InfoSection>
    </InfoPage>
  );
}
