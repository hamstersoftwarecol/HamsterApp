"use client";

import type { FlightSearchBody } from "@hamsterapp/core-api-client";
import {
  NO_FILTERS,
  RESULTS_MESSAGES,
  activeFilterCount,
  applyFilters,
  buildFacets,
  groupFareOptions,
  hasActiveFilters,
  isExpired,
  isStale,
  sortOffers,
  useFlightSearch,
  useNow,
  type ResultFilters,
  type SortMode,
} from "@hamsterapp/feature-flight-results";
import { checkoutPath } from "@hamsterapp/feature-checkout";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FiltersPanel } from "./components/FiltersPanel";
import { OfferCard } from "./components/OfferCard";
import { ResultsSkeleton } from "./components/ResultsSkeleton";
import { SortTabs } from "./components/SortTabs";
import { apiClient } from "./hooks/apiClient";


const Notice = ({ tone = "info", title, children }: { tone?: "info" | "warning"; title: string; children?: React.ReactNode }) => (
  <div role={tone === "warning" ? "alert" : "status"} className={`rounded-lg border p-4 ${tone === "warning" ? "border-danger-ink bg-surface-000" : "border-line bg-brand-soft"}`}>
    <p className="font-semibold">{title}</p>
    {children && <div className="mt-1 text-sm text-ink-secondary">{children}</div>}
  </div>
);

/** Resultados de vuelos: HU-020 a HU-026, HU-028 a HU-032. */
export const FlightResults = ({ query, searchParams }: { query: FlightSearchBody; searchParams: string }) => {
  const router = useRouter();
  const { state, retry } = useFlightSearch(apiClient, query);
  const [sortMode, setSortMode] = useState<SortMode>("best");
  const [filters, setFilters] = useState<ResultFilters>(NO_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const now = useNow();

  const offers = useMemo(() => (state.status === "success" ? state.data.offers : []), [state]);
  const facets = useMemo(() => buildFacets(offers), [offers]);
  const visible = useMemo(() => sortOffers(applyFilters(offers, filters), sortMode), [offers, filters, sortMode]);
  const groups = useMemo(() => groupFareOptions(visible), [visible]);
  const totalFlights = useMemo(() => groupFareOptions(offers).length, [offers]);

  if (state.status === "loading") return <ResultsSkeleton />;

  if (state.status === "error") {
    return (
      <Notice tone="warning" title={RESULTS_MESSAGES.errorTitle}>
        <p>{state.message}</p>
        <button type="button" onClick={retry} className="mt-3 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-on">
          {RESULTS_MESSAGES.retry}
        </button>
      </Notice>
    );
  }

  const { meta } = state.data;
  if (offers.length === 0) {
    return (
      <Notice title={RESULTS_MESSAGES.emptyTitle}>
        <p>{RESULTS_MESSAGES.emptyHint}</p>
        <Link href="/" className="mt-3 inline-block font-semibold text-brand hover:underline">
          Cambiar la búsqueda
        </Link>
      </Notice>
    );
  }

  const currency = offers[0]?.currency ?? "USD";
  const filtersPanel = <FiltersPanel filters={filters} onChange={setFilters} facets={facets} currency={currency} />;

  return (
    <div className="space-y-4">
      {meta.providerId === "demo" && <Notice title="Modo demostración">{RESULTS_MESSAGES.demoNotice}</Notice>}
      {isStale(meta.searchedAt, now) && (
        <Notice tone="warning" title={RESULTS_MESSAGES.staleTitle}>
          <p>{RESULTS_MESSAGES.staleHint}</p>
          <button type="button" onClick={retry} className="mt-3 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-on">
            {RESULTS_MESSAGES.refresh}
          </button>
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="sticky top-4 rounded-lg border border-line bg-surface-000 p-4">{filtersPanel}</div>
        </aside>

        <section aria-label="Resultados" className="min-w-0 space-y-4">
          <SortTabs offers={applyFilters(offers, filters)} value={sortMode} onChange={setSortMode} />
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-ink-secondary" aria-live="polite">
              {RESULTS_MESSAGES.resultsCount(groups.length, totalFlights)}
            </p>
            <button
              type="button"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((open) => !open)}
              className="rounded-md border border-line bg-surface-000 px-3 py-1.5 text-sm font-semibold lg:hidden"
            >
              Filtros{hasActiveFilters(filters) ? ` (${activeFilterCount(filters)})` : ""}
            </button>
          </div>
          {showFilters && <div className="rounded-lg border border-line bg-surface-000 p-4 lg:hidden">{filtersPanel}</div>}

          {groups.length === 0 ? (
            <Notice title={RESULTS_MESSAGES.emptyFiltersTitle}>
              <button type="button" onClick={() => setFilters(NO_FILTERS)} className="font-semibold text-brand hover:underline">
                {RESULTS_MESSAGES.clearFilters}
              </button>
            </Notice>
          ) : (
            <ul className="space-y-3">
              {groups.map((group) => (
                <li key={group.key}>
                  <OfferCard
                    group={group}
                    expired={isExpired(group.lead, now)}
                    onChoose={(offer) => router.push(checkoutPath(offer.id, offer.totalAmountMinor, searchParams))}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
