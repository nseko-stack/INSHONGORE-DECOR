"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { groupGalleryItems } from "@/src/lib/gallery";
import Navbar from "@/src/components/layout/Navbar";
import Footer from "@/src/components/layout/Footer";

interface GalleryItem {
  id: number;
  title: string;
  description: string | null;
  image_url: string;
  category: string | null;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const fallbackGallery: GalleryItem[] = [
  {
    id: 1,
    title: "Outdoor ceremony styling",
    description: "Floral draping and warm outdoor decor",
    image_url: "/image_82106a9e.jpg",
    category: "Outdoor styling",
    is_featured: true,
    is_active: true,
    created_at: "",
    updated_at: "",
  },
  {
    id: 2,
    title: "Elegant reception table",
    description: "A complete tablescape with coordinated florals",
    image_url: "/image_fbec8312.jpg",
    category: "Tablescape",
    is_featured: true,
    is_active: true,
    created_at: "",
    updated_at: "",
  },
  {
    id: 3,
    title: "Warm celebration details",
    description: "Layered linens, flowers, and place settings",
    image_url: "/image_2abf8a0e.jpg",
    category: "Wedding details",
    is_featured: false,
    is_active: true,
    created_at: "",
    updated_at: "",
  },
  {
    id: 4,
    title: "Immersive event atmosphere",
    description: "Draped canopy and coordinated dining decor",
    image_url: "/image_6ef6d10.jpg",
    category: "Event styling",
    is_featured: true,
    is_active: true,
    created_at: "",
    updated_at: "",
  },
];

export default function GalleryPage() {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const closeButton = useRef<HTMLButtonElement>(null);
  const lightboxDialog = useRef<HTMLElement>(null);

  const galleryGroups = useMemo(() => groupGalleryItems(gallery), [gallery]);
  const selectedGroup = galleryGroups.find(
    (group) => group.category.toLowerCase() === selectedCategory?.toLowerCase()
  );
  const lightboxItems = selectedGroup?.items ?? [];
  const activeImage = lightboxIndex === null ? null : lightboxItems[lightboxIndex];

  const fetchGallery = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${API_URL}/api/gallery`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Failed to load gallery");

      const items = data.gallery ?? data.data ?? [];
      if (!Array.isArray(items)) throw new Error("Gallery data is unavailable");
      setGallery(items.length > 0 ? items : fallbackGallery);
      setSelectedCategory(new URLSearchParams(window.location.search).get("category"));
    } catch (fetchError) {
      console.error("Failed to fetch gallery:", fetchError);
      setGallery(fallbackGallery);
      setError("");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchGallery();
  }, [fetchGallery]);

  useEffect(() => {
    if (lightboxIndex === null || !activeImage) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") {
        setLightboxIndex((index) => index === null ? null : (index + 1) % lightboxItems.length);
      }
      if (event.key === "ArrowLeft") {
        setLightboxIndex((index) => index === null ? null : (index - 1 + lightboxItems.length) % lightboxItems.length);
      }
      if (event.key === "Tab") {
        const focusable = lightboxDialog.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [activeImage, lightboxIndex, lightboxItems.length]);

  function chooseCategory(category: string | null) {
    setSelectedCategory(category);
    setLightboxIndex(null);
    const url = category
      ? `/gallery?category=${encodeURIComponent(category)}`
      : "/gallery";
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F5F1EA] text-[#171717]">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10">
        <Link href="/" className="mb-8 inline-flex min-h-10 items-center text-xs uppercase tracking-[0.16em] text-[#756D62] transition hover:text-[#A98216]">
          Back to home
        </Link>
        <p className="text-xs uppercase tracking-[0.35em] text-[#A98216]">Our Gallery</p>
        <h1 className="mt-5 max-w-3xl text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
          {selectedGroup ? `${selectedGroup.category} Gallery` : "Explore our work by category."}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5F554C]">
          Browse celebrations and details we have styled. Choose a category to see its photographs.
        </p>

        {!loading && !error && galleryGroups.length > 0 && (
          <div className="mt-8" role="group" aria-label="Filter gallery by category">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!selectedCategory}
                onClick={() => chooseCategory(null)}
                className={`min-h-11 rounded-full border px-4 py-2 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A98216] ${!selectedCategory ? "border-[#171717] bg-[#171717] text-white" : "border-[#D8CCBA] text-[#5F554C] hover:border-[#A98216] hover:text-[#8D6C1D]"}`}
              >
                All categories
              </button>
              {galleryGroups.map((group) => (
                <button
                  key={group.category}
                  type="button"
                  aria-pressed={selectedCategory?.toLowerCase() === group.category.toLowerCase()}
                  onClick={() => chooseCategory(group.category)}
                  className={`min-h-11 rounded-full border px-4 py-2 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A98216] ${selectedCategory?.toLowerCase() === group.category.toLowerCase() ? "border-[#171717] bg-[#171717] text-white" : "border-[#D8CCBA] text-[#5F554C] hover:border-[#A98216] hover:text-[#8D6C1D]"}`}
                >
                  {group.category} <span className="ml-1 opacity-60">{group.items.length}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div role="status" aria-label="Loading gallery" className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="animate-pulse overflow-hidden rounded-3xl border border-[#EADFCB] bg-white">
                <div className="aspect-[4/3] bg-[#EADFCB]" />
                <div className="space-y-3 p-6"><div className="h-5 w-1/2 rounded bg-[#EADFCB]" /><div className="h-4 w-full rounded bg-[#EADFCB]" /></div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div role="alert" className="mt-12 flex flex-col gap-4 border border-red-200 bg-red-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-800">{error}</p>
            <button type="button" onClick={() => void fetchGallery()} className="min-h-11 border border-red-300 px-4 py-2 text-xs uppercase tracking-[0.15em] text-red-800 hover:bg-red-100">Try again</button>
          </div>
        )}

        {!loading && !error && gallery.length === 0 && (
          <div className="mt-12 rounded-3xl border border-[#EADFCB] bg-white px-6 py-16 text-center">
            <p className="text-sm text-[#4D443D]">Our gallery is being updated.</p>
          </div>
        )}

        {!loading && !error && gallery.length > 0 && !selectedCategory && (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {galleryGroups.map((group) => (
              <button
                key={group.category}
                type="button"
                onClick={() => chooseCategory(group.category)}
                className="group relative min-h-72 overflow-hidden rounded-3xl border border-[#EADFCB] bg-[#EADFCB] text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A98216]"
              >
                <Image src={group.items[0].image_url} alt={`${group.category} event styling`} fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-left text-white sm:p-8">
                  <span>
                    <span className="block text-2xl font-medium">{group.category}</span>
                    <span className="mt-2 block text-sm text-white/75">{group.items.length} {group.items.length === 1 ? "photo" : "photos"}</span>
                  </span>
                  <span className="shrink-0 border border-white/70 px-4 py-2 text-[10px] uppercase tracking-[0.16em]">View photos</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {!loading && !error && selectedCategory && !selectedGroup && (
          <div className="mt-10 rounded-3xl border border-[#EADFCB] bg-white px-6 py-16 text-center">
            <p className="text-sm text-[#4D443D]">No photos found in this category.</p>
            <button type="button" onClick={() => chooseCategory(null)} className="mt-5 min-h-11 text-xs uppercase tracking-[0.16em] text-[#8D6C1D] underline underline-offset-4">Browse all categories</button>
          </div>
        )}

        {!loading && !error && selectedGroup && (
          <section aria-label={`${selectedGroup.category} photographs`} className="mt-10">
            <div className="mb-5 flex items-center justify-between gap-4">
              <p aria-live="polite" className="text-sm text-[#756D62]">{selectedGroup.items.length} {selectedGroup.items.length === 1 ? "photo" : "photos"}</p>
              <button type="button" onClick={() => chooseCategory(null)} className="min-h-11 text-xs uppercase tracking-[0.16em] text-[#8D6C1D] underline underline-offset-4">All categories</button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {selectedGroup.items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`View ${item.title}${item.description ? `: ${item.description}` : ""}`}
                  className="group overflow-hidden rounded-3xl border border-[#EADFCB] bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A98216]"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden bg-[#EADFCB]">
                    <Image src={item.image_url} alt={item.title} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    {item.is_featured && <span className="absolute left-4 top-4 rounded-full bg-black/75 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-[#E6C45A]">Featured</span>}
                    <span className="absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-white">View photo</span>
                  </span>
                  <span className="block p-5">
                    <span className="block text-lg font-medium text-[#171717]">{item.title}</span>
                    {item.description && <span className="mt-2 block text-sm leading-6 text-[#5F554C]">{item.description}</span>}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
        </div>
      </main>
      <Footer />

      {activeImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 p-4 sm:p-8"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setLightboxIndex(null); }}
        >
          <section ref={lightboxDialog} role="dialog" aria-modal="true" aria-label={`${activeImage.title}, photo ${lightboxIndex! + 1} of ${lightboxItems.length}`} className="relative flex max-h-full w-full max-w-6xl flex-col items-center">
            <button ref={closeButton} type="button" onClick={() => setLightboxIndex(null)} aria-label="Close photo viewer" className="absolute -top-1 right-0 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/20">×</button>
            <div className="relative flex min-h-[55vh] w-full flex-1 items-center justify-center sm:min-h-[65vh]">
              <Image src={activeImage.image_url} alt={activeImage.title} fill unoptimized sizes="100vw" className="object-contain" />
              {lightboxItems.length > 1 && (
                <>
                  <button type="button" aria-label="Previous photo" onClick={() => setLightboxIndex((index) => index === null ? null : (index - 1 + lightboxItems.length) % lightboxItems.length)} className="absolute left-0 inline-flex h-12 w-12 items-center justify-center rounded-full bg-black/65 text-2xl text-white hover:bg-black">‹</button>
                  <button type="button" aria-label="Next photo" onClick={() => setLightboxIndex((index) => index === null ? null : (index + 1) % lightboxItems.length)} className="absolute right-0 inline-flex h-12 w-12 items-center justify-center rounded-full bg-black/65 text-2xl text-white hover:bg-black">›</button>
                </>
              )}
            </div>
            <div className="mt-4 w-full max-w-3xl text-center text-white">
              <h2 className="text-lg font-medium">{activeImage.title}</h2>
              {activeImage.description && <p className="mt-2 text-sm leading-6 text-white/65">{activeImage.description}</p>}
              <p aria-live="polite" className="mt-2 text-xs text-white/45">{lightboxIndex! + 1} of {lightboxItems.length}</p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
