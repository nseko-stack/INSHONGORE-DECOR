"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { siteContent } from "@/src/content/siteContent";

const heroImages = [
  {
    src: "/image_82106a9e.jpg",
    alt: "Elegant outdoor wedding decoration",
  },
  {
    src: "/image_fbec8312.jpg",
    alt: "Beautifully styled dining table",
  },
  {
    src: "/image_6ef6d10.jpg",
    alt: "Elegant wedding canopy and table decor",
  },
  {
    src: "/image_2abf8a0e.jpg",
    alt: "Warmly decorated outdoor reception",
  },
];

export default function Hero() {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const interval = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % heroImages.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section id="home" className="relative min-h-screen overflow-hidden bg-[#0A0A0A]">
      <div className="absolute inset-0 z-0">
        {heroImages.map((image, index) => (
          <div
            key={image.src}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === activeImage ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={index !== activeImage}
          >
            <Image
              src={image.src}
              alt={index === activeImage ? image.alt : ""}
              fill
              priority={index === 0}
              sizes="100vw"
              className="object-cover"
            />
          </div>
        ))}

        <div className="absolute inset-0 bg-black/50" />

        <div
          className="absolute bottom-6 right-4 flex gap-2 sm:bottom-8 sm:right-6 lg:right-10"
          aria-label="Choose hero image"
        >
          {heroImages.map((image, index) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`Show hero image ${index + 1}`}
              aria-current={index === activeImage ? "true" : undefined}
              className={`h-1.5 transition-all duration-300 ${
                index === activeImage
                  ? "w-8 bg-[#D4AF37]"
                  : "w-4 bg-white/50 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-end px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-10 lg:pb-20">
        <div className="max-w-4xl">
          <p className="mb-5 text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] sm:mb-6 sm:text-xs sm:tracking-[0.35em]">
            {siteContent.hero.eyebrow}
          </p>

          <h1 className="text-[2.8rem] leading-[0.9] tracking-[-0.05em] text-white sm:text-6xl lg:text-[6rem]">
            Moments
            <br />
            Worth
            <br />
            <strong className="font-bold">Remembering.</strong>
          </h1>

          <p className="mt-6 max-w-xl text-[11px] leading-7 tracking-[0.08em] text-white sm:text-xs sm:leading-relaxed">
            {siteContent.hero.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3 sm:mt-10 sm:gap-4">
            <Link
              href="/booking"
              className="inline-flex min-h-12 items-center border border-[#D4AF37] bg-[#D4AF37] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-black transition-all duration-300 hover:bg-transparent hover:text-[#D4AF37] sm:px-7 sm:py-4 sm:text-xs"
            >
              Book Your Event
            </Link>
            <Link
              href="/services"
              className="inline-flex min-h-12 items-center border border-white/50 px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-white transition-all duration-300 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-black sm:px-7 sm:py-4 sm:text-xs"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
