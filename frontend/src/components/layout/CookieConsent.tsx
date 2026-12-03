"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "inshongore-cookie-consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(CONSENT_KEY) === null);
    } catch {
      setVisible(true);
    }
  }, []);

  function choose(value: "accepted" | "declined") {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } finally {
      setVisible(false);
    }
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-[#E7DED0] bg-[#F5F1EA] shadow-[0_-8px_30px_rgba(23,23,23,0.12)]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <div className="max-w-2xl">
          <h2 className="text-sm font-semibold text-[#171717]">Your cookie choice</h2>
          <p className="mt-1 text-sm leading-6 text-[#5F554C]">
            We use an essential cookie for administrator sign-in. We do not currently use analytics or advertising cookies. You can accept or decline optional cookies; your choice is saved in this browser. {" "}
            <Link href="/cookies" className="underline underline-offset-4 hover:text-[#A98216]">
              Cookie policy
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => choose("declined")}
            className="rounded-full border border-[#8D8173] px-5 py-2.5 text-sm text-[#413C35] transition hover:bg-[#EAE2D6]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="rounded-full bg-[#171717] px-5 py-2.5 text-sm text-white transition hover:bg-[#413C35]"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  );
}
