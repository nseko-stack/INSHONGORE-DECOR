
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import AdminHeader from "@/src/components/admin/AdminHeader";
import AdminSidebar from "@/src/components/admin/AdminSidebar";
import ServiceTable from "@/src/components/admin/services/ServiceTable";
import ServiceForm from "@/src/components/admin/services/ServiceForm";
import LoadingIndicator from "@/src/components/ui/LoadingIndicator";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://inshongore-decor-api.onrender.com";

interface ApiService {
  id: number;
  name: string;
  category: string;
  price: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ServicesResponse {
  success: boolean;
  services?: ApiService[];
  data?: ApiService[];
  message?: string;
}

interface Service {
  id: number;
  name: string;
  category: string;
  price: string;
  description: string;
  status: "Active" | "Inactive";
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);

  const [showForm, setShowForm] = useState(false);

  const [selectedService, setSelectedService] =
    useState<Service | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  /*
   * Convert one service from the backend format
   * into the format expected by the frontend UI.
   */
  function formatService(
    service: ApiService
  ): Service {
    return {
      id: service.id,
      name: service.name,
      category: service.category,
      price: service.price,
      description: service.description ?? "",
      status: service.is_active
        ? "Active"
        : "Inactive",
    };
  }

  /*
   * Load services from the backend.
   */
  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/services/admin`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to load services (${response.status})`
        );
      }

      const data: ServicesResponse =
        await response.json();

      console.log(
        "Services API response:",
        data
      );

      /*
       * Support the possible response structures:
       *
       * {
       *   success: true,
       *   services: [...]
       * }
       *
       * OR
       *
       * {
       *   success: true,
       *   data: [...]
       * }
       */

      const serviceList =
        data.services ?? data.data ?? [];

      if (!Array.isArray(serviceList)) {
        throw new Error(
          "Invalid services response from server"
        );
      }

      const formattedServices =
        serviceList.map(
          (service) =>
            formatService(service)
        );

      setServices(formattedServices);
    } catch (error) {
      console.error(
        "Failed to fetch services:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load services. Please try again."
      );

      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();
    return services.filter((service) => {
      const matchesSearch = !query || [service.name, service.category, service.description]
        .some((value) => value.toLowerCase().includes(query));
      const matchesStatus = statusFilter === "All" || service.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, services, statusFilter]);

  /*
   * Load services when the page opens.
   */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchServices();
  }, [fetchServices]);

  /*
   * Open the form for creating a new service.
   */
  function handleAddService() {
    setSelectedService(null);
    setShowForm(true);
  }

  /*
   * Open the form for editing an existing service.
   */
  function handleEditService(
    service: Service
  ) {
    setSelectedService(service);
    setShowForm(true);
  }

  /*
   * Close the service form.
   */
  function handleCloseForm() {
    setShowForm(false);
    setSelectedService(null);
  }

  async function handleFormSuccess() {
    handleCloseForm();
    await fetchServices();
  }

  /*
   * Loading state.
   */
  if (loading) {
    return <LoadingIndicator label="Loading services..." fullScreen />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0A] text-white lg:flex-row">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />

        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          {/* PAGE HEADER */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
                Management
              </p>

              <h1 className="mt-4 text-3xl font-medium tracking-tight sm:text-4xl">
                Services
              </h1>

              <p className="mt-3 text-sm leading-7 text-white/45">
                Manage the services displayed to
                customers across the public site.
              </p>
            </div>

            <button
              onClick={handleAddService}
              className="border border-[#D4AF37] bg-[#D4AF37] px-5 py-3 text-xs uppercase tracking-[0.18em] text-black transition hover:bg-transparent hover:text-[#D4AF37]"
            >
              Add Service
            </button>
          </div>

          {/* ERROR */}
          {error && (
            <div role="alert" className="mb-6 flex items-center justify-between border border-red-500/20 bg-red-500/10 px-5 py-4">
              <p className="text-xs text-red-400">
                {error}
              </p>

              <button
                onClick={fetchServices}
                className="text-[10px] uppercase tracking-[0.16em] text-red-300 hover:text-white"
              >
                Retry
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="border border-white/10 bg-[#111111] p-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                Total services
              </p>

              <p className="mt-3 text-2xl font-medium text-[#D4AF37]">
                {services.length}
              </p>
            </div>

            <div className="border border-white/10 bg-[#111111] p-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                Active
              </p>

              <p className="mt-3 text-2xl font-medium text-[#D4AF37]">
                {
                  services.filter(
                    (service) =>
                      service.status === "Active"
                  ).length
                }
              </p>
            </div>

            <div className="border border-white/10 bg-[#111111] p-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                Inactive
              </p>

              <p className="mt-3 text-2xl font-medium text-[#D4AF37]">
                {
                  services.filter(
                    (service) =>
                      service.status === "Inactive"
                  ).length
                }
              </p>
            </div>
          </div>

          <div className="mb-4 grid gap-3 border border-white/10 bg-[#111111] p-4 sm:grid-cols-[1fr_auto]">
            <label className="sr-only" htmlFor="service-search">Search services</label>
            <input
              id="service-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by service, category or description"
              className="min-h-11 w-full border border-white/15 bg-white/[0.04] px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#D4AF37]"
            />
            <label className="sr-only" htmlFor="service-status-filter">Filter services by status</label>
            <select
              id="service-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
              className="min-h-11 border border-white/15 bg-[#171717] px-4 text-sm text-white outline-none focus:border-[#D4AF37]"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* SERVICE TABLE */}
          {filteredServices.length === 0 && services.length > 0 ? (
            <div className="border border-white/10 bg-[#111111] px-6 py-12 text-center" role="status">
              <p className="text-sm text-white/65">No services match those filters.</p>
              <button type="button" onClick={() => { setSearch(""); setStatusFilter("All"); }} className="mt-4 min-h-10 text-xs uppercase tracking-[0.15em] text-[#D4AF37] underline underline-offset-4">Clear filters</button>
            </div>
          ) : (
            <ServiceTable
              services={filteredServices}
              onEdit={handleEditService}
              onRefresh={handleFormSuccess}
            />
          )}
        </main>
      </div>

      {/* SERVICE FORM */}
      {showForm && (
        <ServiceForm
          service={selectedService}
          onClose={handleCloseForm}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
}
