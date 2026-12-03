import type { ReactNode } from "react";
import Link from "next/link";
import Footer from "@/src/components/layout/Footer";
import Navbar from "@/src/components/layout/Navbar";

type LegalPageProps = {
  title: string;
  intro: string;
  sections: {
    heading: string;
    content: ReactNode;
  }[];
};

export default function LegalPage({
  title,
  intro,
  sections,
}: LegalPageProps) {
  return (
    <div className="min-h-screen bg-[#F5F1EA] text-[#171717]">
      <Navbar />
      <div aria-hidden="true" className="h-[3.75rem] sm:h-16 lg:h-[4.5rem]" />
      <main className="mx-auto max-w-4xl px-6 py-16 sm:px-8 sm:py-24">
        <Link
          href="/"
          className="text-xs uppercase tracking-[0.16em] text-[#756D62] transition hover:text-[#A98216]"
        >
          Back to home
        </Link>

        <p className="mt-10 text-xs uppercase tracking-[0.35em] text-[#A98216]">
          Inshongore Decor
        </p>
        <h1 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-[#5F554C]">
          {intro}
        </p>
        <p className="mt-4 text-xs text-[#756D62]">Last updated: December 3, 2026</p>

        <div className="mt-12 space-y-10">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-medium">{section.heading}</h2>
              <div className="mt-3 space-y-4 text-sm leading-7 text-[#5F554C]">
                {section.content}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-12 border-t border-[#E7DED0] pt-6 text-sm leading-7 text-[#5F554C]">
          Questions?{" "}
          <a
            href="mailto:hello@inshongoredecor.com"
            className="text-[#8D6C1D] underline underline-offset-4 hover:text-[#171717]"
          >
            Contact Inshongore Decor
          </a>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}
