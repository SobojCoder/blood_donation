import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Privacy Policy | LifeDrop",
  description: "How LifeDrop collects, uses, and protects your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Privacy Policy"
      description="This policy explains what information LifeDrop collects and how it is used to operate the blood donation platform."
    >
      <InfoSection title="Information we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>Account details such as your name, email address, role, and profile photo.</li>
          <li>Optional donor details such as blood group, district, and upazila.</li>
          <li>Donation request information you submit, including recipient and hospital details.</li>
          <li>Donation commitments, status updates, and request history.</li>
          <li>Funding records needed to confirm contributions processed by our payment provider.</li>
          <li>Messages you send through the Contact Us form, including your phone number if provided.</li>
        </ul>
      </InfoSection>

      <InfoSection title="How we use information">
        <p>
          We use your information to authenticate your account, display and
          manage donation requests, connect requesters with donors, show
          contribution history, respond to contact messages, and help
          administrators keep the platform safe. We do not sell your personal
          information.
        </p>
      </InfoSection>

      <InfoSection title="Publicly visible information">
        <p>
          Pending donation requests show the requester&apos;s name, recipient
          details, hospital information, blood group, and donation schedule so
          donors can decide whether to respond. Donor contact details are only
          shared with the requester after a donor agrees to donate.
        </p>
      </InfoSection>

      <InfoSection title="Payments and security">
        <p>
          Funding contributions are processed by Stripe. LifeDrop does not
          store full card details. We use authentication cookies and
          server-side authorization checks to protect account actions and
          restrict management features to the appropriate roles.
        </p>
      </InfoSection>

      <InfoSection title="Contact">
        <p>
          If you have a question about this policy or your data, please use the
          Contact Us page to reach our team.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
