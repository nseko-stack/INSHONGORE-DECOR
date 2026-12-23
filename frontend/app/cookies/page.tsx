import type { Metadata } from "next";
import LegalPage from "@/src/components/layout/LegalPage";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Find out how Inshongore Decor uses essential cookies on its website.",
};

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="This page describes the cookies used by Inshongore Decor and how you can manage them in your browser."
      sections={[
        {
          heading: "What cookies are",
          content: (
            <p>
              Cookies are small files that a website can store in your browser.
              They can support essential functions such as keeping an
              administrator securely signed in.
            </p>
          ),
        },
        {
          heading: "Essential authentication cookie",
          content: (
            <p>
              The administrative sign-in feature uses an essential cookie
              named <code className="rounded bg-[#EAE2D6] px-1.5 py-0.5">admin_token</code>.
              It stores an authentication token so authorized administrators
              can access protected tools. It is marked HttpOnly, is set to
              expire after 24 hours, and is cleared when the administrator
              signs out. This cookie is used only for authentication and is
              not used for advertising.
            </p>
          ),
        },
        {
          heading: "Analytics and advertising",
          content: (
            <p>
              We do not currently use analytics or advertising cookies on this
              website. If this changes, we will update this policy and provide
              any choices required by applicable law.
            </p>
          ),
        },
        {
          heading: "Your cookie choice",
          content: (
            <p>
              The cookie prompt lets you accept or decline optional cookies.
              Your selection is saved in your browser&apos;s local storage so
              the prompt does not appear again on each visit. We currently do
              not set optional analytics or advertising cookies, so either
              choice leaves the site&apos;s current cookie use unchanged. The
              essential administrator sign-in cookie remains necessary for
              that feature.
            </p>
          ),
        },
        {
          heading: "Third-party services",
          content: (
            <p>
              Links to WhatsApp, Instagram, or other third-party websites take
              you to services that may use their own cookies. Their use is
              governed by their own policies, not this one.
            </p>
          ),
        },
        {
          heading: "Managing cookies",
          content: (
            <p>
              You can use your browser settings to view or delete cookies and
              restrict future cookies. Blocking essential cookies may prevent
              administrators from signing in; public browsing and booking
              requests do not rely on optional cookies.
            </p>
          ),
        },
      ]}
    />
  );
}
