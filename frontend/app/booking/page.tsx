
"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Footer from "@/src/components/layout/Footer";
import Navbar from "@/src/components/layout/Navbar";
import LoadingIndicator from "@/src/components/ui/LoadingIndicator";

type Service = {
  id: number;
  name: string;
  category: string;
  description: string | null;
  price: string;
  is_active: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getTodayDate() {
  const today = new Date();
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60_000
  );

  return localDate.toISOString().split("T")[0];
}

export default function BookingPage() {
  const formRef = useRef<HTMLFormElement>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [serviceLoadError, setServiceLoadError] = useState("");
  const [step, setStep] = useState(0);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchServices = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/services`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Failed to fetch services");
      const loadedServices: Service[] = (data.services ?? data.data ?? []).filter(
        (service: Service) => service.is_active
      );
      setServices(loadedServices);
      setServiceLoadError("");
      const requestedService = new URLSearchParams(window.location.search).get("service");
      const matchingService = loadedServices.find(
        (service) =>
          String(service.id) === requestedService ||
          service.name.toLowerCase() === requestedService?.toLowerCase()
      );
      if (matchingService) setServiceId(String(matchingService.id));
    } catch (error) {
      console.error("Failed to fetch services:", error);
      setServiceLoadError("Unable to load services. Check your connection and try again.");
    } finally {
      setLoadingServices(false);
    }
  }, []);

  useEffect(() => {
    void fetchServices();
  }, [fetchServices]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customer_name: customerName,
            phone,
            email,
            service_id: Number(serviceId),
            event_date: eventDate,
            location,
            notes,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ?? "Failed to submit booking"
        );
      }

      setSuccessMessage(
        "Your booking request has been submitted successfully. We will contact you soon."
      );

      setCustomerName("");
      setPhone("");
      setEmail("");
      setServiceId("");
      setEventDate("");
      setLocation("");
      setNotes("");
      setStep(0);
    } catch (error) {
      console.error(
        "Booking submission error:",
        error
      );

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to submit booking. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function goToNextStep() {
    if (!formRef.current?.reportValidity()) return;
    setStep((current) => Math.min(current + 1, 2));
  }

  const selectedService = services.find(
    (service) => String(service.id) === serviceId
  );

  return (
    <>
    <Navbar />
    <main className="min-h-screen bg-[#0A0A0A] pt-16 text-white">
      <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="mb-8 inline-flex text-xs uppercase tracking-[0.16em] text-white/45 transition hover:text-[#D4AF37]"
        >
          Back to home
        </Link>

        <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37]">
          Book Now
        </p>

        <h1 className="mt-5 text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
          Reserve your next unforgettable occasion.
        </h1>

        <div className="relative mt-10 h-64 overflow-hidden rounded-[2rem] border border-white/10 sm:h-80">
          <Image
            src="/image_2abf8a0e.jpg"
            alt="A beautifully styled event tablescape"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 900px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        </div>

        <div className="mt-12 rounded-[2rem] border border-white/10 bg-[#111111] p-6 sm:p-8">
          {successMessage && (
            <div role="status" aria-live="polite" className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-4 text-sm text-green-300">
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div role="alert" className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-4 text-sm text-red-300">
              {errorMessage}
            </div>
          )}

          {serviceLoadError && (
            <div role="alert" className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-4 text-sm text-amber-200 sm:flex-row sm:items-center sm:justify-between">
              <p>{serviceLoadError}</p>
              <button
                type="button"
                onClick={() => {
                  setLoadingServices(true);
                  setServiceLoadError("");
                  void fetchServices();
                }}
                disabled={loadingServices}
                className="min-h-10 border border-amber-300/40 px-4 py-2 text-xs uppercase tracking-[0.14em] text-amber-100 hover:bg-amber-300/10 disabled:opacity-50"
              >
                {loadingServices ? "Loading..." : "Try again"}
              </button>
            </div>
          )}

          <ol aria-label="Booking steps" className="mb-8 grid grid-cols-3 gap-3">
            {["Event", "Your details", "Review"].map((label, index) => (
              <li
                key={label}
                aria-current={step === index ? "step" : undefined}
                className={`border-t-2 pt-3 text-[10px] uppercase tracking-[0.14em] sm:text-xs ${
                  step >= index
                    ? "border-[#D4AF37] text-[#D4AF37]"
                    : "border-white/15 text-white/40"
                }`}
              >
                <span className="mr-2">{index + 1}.</span>{label}
              </li>
            ))}
          </ol>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            aria-busy={submitting}
            className="grid gap-5"
          >
            {step === 0 && (
            <div className="grid gap-5">
              <label className="text-sm text-white/80">
                <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  Service
                </span>
                <select
                  value={serviceId}
                  onChange={(event) => setServiceId(event.target.value)}
                  required
                  disabled={loadingServices || services.length === 0}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-white focus:border-[#D4AF37] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {loadingServices ? "Loading services..." : services.length === 0 ? "No services available" : "Select a service"}
                  </option>
                  {services.filter((service) => service.is_active).map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} — {service.price}
                    </option>
                  ))}
                </select>
                {loadingServices && (
                  <LoadingIndicator label="Loading services..." className="mt-3 justify-start text-xs" />
                )}
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm text-white/80">
                  <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                    Event date
                  </span>
                  <input
                    type="date"
                    value={eventDate}
                    min={getTodayDate()}
                    onChange={(event) => setEventDate(event.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>

                <label className="text-sm text-white/80">
                  <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                    Event location
                  </span>
                  <input
                    type="text"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Venue or area"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
              </div>
            </div>
            )}

            {step === 1 && <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm text-white/80">
                <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  Name
                </span>

                <input
                  type="text"
                  autoComplete="name"
                  value={customerName}
                  onChange={(event) =>
                    setCustomerName(event.target.value)
                  }
                  placeholder="Your name"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                />
              </label>

              <label className="text-sm text-white/80">
                <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  Phone
                </span>

                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  placeholder="0782543693"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                />
              </label>
              <label className="text-sm text-white/80">
                <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  Email
                </span>

                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                />
              </label>
            </div>
            }

            {step === 2 && (
              <div className="grid gap-6">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                  <h2 className="text-sm font-medium uppercase tracking-[0.15em] text-[#D4AF37]">
                    Your event
                  </h2>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div><dt className="text-white/45">Service</dt><dd className="mt-1">{selectedService?.name}</dd></div>
                    <div><dt className="text-white/45">Date</dt><dd className="mt-1">{eventDate}</dd></div>
                    <div><dt className="text-white/45">Location</dt><dd className="mt-1">{location}</dd></div>
                    <div><dt className="text-white/45">Contact</dt><dd className="mt-1">{customerName} · {phone}</dd></div>
                  </dl>
                </div>
                <label className="text-sm text-white/80">
                  <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                    Additional details
                  </span>
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Tell us about your event or any special requests."
                    rows={4}
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </label>
              </div>
            )}

            <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((current) => current - 1)}
                  className="min-h-12 border border-white/20 px-5 py-3 text-xs uppercase tracking-[0.16em] text-white transition hover:border-white/50"
                >
                  Back
                </button>
              ) : <span />}
              {step < 2 ? (
                <button
                  type="button"
                  onClick={goToNextStep}
                  disabled={loadingServices || services.length === 0}
                  className="min-h-12 border border-[#D4AF37] bg-[#D4AF37] px-5 py-3 text-xs uppercase tracking-[0.16em] text-black transition hover:bg-transparent hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || loadingServices || services.length === 0}
                  className="min-h-12 border border-[#D4AF37] bg-[#D4AF37] px-5 py-3 text-xs uppercase tracking-[0.16em] text-black transition hover:bg-transparent hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Sending your request..." : "Submit booking request"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </main>
    <Footer isDark />
    </>
  );
}
