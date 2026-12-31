import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Terms & Conditions | LifeDrop",
  description: "Terms for using the LifeDrop blood donation platform.",
};

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Terms & Conditions"
      description="By using LifeDrop, you agree to use the platform responsibly and in line with these terms."
    >
      <InfoSection title="Using LifeDrop">
        <p>
          LifeDrop provides a platform for posting and responding to blood
          donation requests. You must provide accurate information when
          creating requests or responding to them, and you must keep your
          account credentials secure.
        </p>
      </InfoSection>

      <InfoSection title="Donation requests and commitments">
        <p>
          Only respond to a request if you genuinely intend to donate and are
          able to meet the stated schedule. If your plans change, cancel your
          commitment promptly so another donor can respond. Requesters should
          update or cancel their request when it is no longer needed.
        </p>
      </InfoSection>

      <InfoSection title="Not medical advice">
        <p>
          LifeDrop does not provide medical advice or guarantee the
          suitability, availability, or eligibility of any donor. Hospitals
          and qualified healthcare professionals determine eligibility and
          manage all medical care.
        </p>
      </InfoSection>

      <InfoSection title="Account permissions and enforcement">
        <p>
          Donors manage their own requests and donation commitments.
          Volunteers and administrators have additional management access as
          shown in their dashboards. Accounts that misuse the platform or
          violate these terms may be blocked by an administrator.
        </p>
      </InfoSection>

      <InfoSection title="Funding contributions">
        <p>
          Contributions are voluntary and are processed securely through
          Stripe. Payment confirmation and receipts are recorded in your
          funding history once the payment provider confirms the transaction.
        </p>
      </InfoSection>

      <InfoSection title="Changes to these terms">
        <p>
          We may update these terms as the platform evolves. Continued use of
          LifeDrop after changes are published means you accept the updated
          terms.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
