import type { Metadata } from "next";
import LegalPage from "@/src/components/layout/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how Inshongore Decor collects, uses, and protects information submitted through our website.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains how Inshongore Decor handles personal information when you visit our website, contact us, or submit a booking request."
      sections={[
        {
          heading: "Information we collect",
          content: (
            <>
              <p>
                If you submit a contact inquiry, we collect the name, email
                address, optional phone number, subject, and message you provide.
                Booking requests may include your name, phone number, optional
                email address, selected service, event date, location, and
                additional notes.
              </p>
              <p>
                When an administrator signs in, we process account information
                needed to authenticate and secure access to the site&apos;s
                administrative tools. Our website infrastructure may also
                process technical information sent by your browser, such as
                network and device information, to deliver and protect the
                service.
              </p>
            </>
          ),
        },
        {
          heading: "How we use information",
          content: (
            <p>
              We use information to respond to inquiries, review and manage
              bookings, communicate with you about requested services, operate
              and secure the website, and meet applicable legal obligations. We
              do not sell personal information.
            </p>
          ),
        },
        {
          heading: "Sharing and service providers",
          content: (
            <p>
              We may share information with providers that support website
              hosting, data storage, and communications, and when disclosure is
              required by law or needed to protect our rights and the security
              of our services. These providers may process information on our
              behalf. Information may be processed in countries other than
              Rwanda depending on where those providers operate.
            </p>
          ),
        },
        {
          heading: "Retention and security",
          content: (
            <p>
              We keep information for as long as reasonably needed to respond
              to you, manage our services and records, and meet legal
              requirements. We use reasonable measures to protect information,
              but no method of online transmission or storage can be guaranteed
              to be completely secure.
            </p>
          ),
        },
        {
          heading: "Your choices",
          content: (
            <p>
              You may contact us to request access to, correction of, or
              deletion of personal information you have provided, subject to
              applicable legal requirements. You can also choose not to provide
              requested information, although we may then be unable to respond
              to an inquiry or process a booking.
            </p>
          ),
        },
        {
          heading: "Third-party websites",
          content: (
            <p>
              Our website may link to services such as WhatsApp and Instagram.
              Those services have their own privacy practices, which apply when
              you visit or use them.
            </p>
          ),
        },
        {
          heading: "Changes to this policy",
          content: (
            <p>
              We may update this policy as our practices or services change.
              The date above indicates when it was most recently updated.
            </p>
          ),
        },
      ]}
    />
  );
}
