"use client";

import { formatMoney } from "@hamsterapp/core-utils";
import {
  RESULTS_MESSAGES,
  STOPS_LABELS,
  hasActiveFilters,
  toggleValue,
  type AirlineFacet,
  type ResultFilters,
  type StopsFacet,
} from "@hamsterapp/feature-flight-results";

type FiltersPanelProps = {
  filters: ResultFilters;
  onChange: (filters: ResultFilters) => void;
  facets: { stops: StopsFacet[]; airlines: AirlineFacet[] };
  currency: string;
};

const Option = ({ checked, disabled, label, price, onToggle }: { checked: boolean; disabled?: boolean; label: string; price: string | null; onToggle: () => void }) => (
  <label className={`flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-surface-100 ${disabled ? "cursor-not-allowed opacity-40" : ""}`}>
    <input type="checkbox" checked={checked} disabled={disabled} onChange={onToggle} className="size-4 shrink-0 accent-[var(--brand)]" />
    <span className="min-w-0 flex-1">
      <span className="block">{label}</span>
      {price && <span className="block text-xs text-ink-secondary tabular-nums">desde {price}</span>}
    </span>
  </label>
);

/** Filtros por escalas (HU-023) y aerolínea (HU-024), con el precio mínimo de cada opción. */
export const FiltersPanel = ({ filters, onChange, facets, currency }: FiltersPanelProps) => {
  const price = (amountMinor: number | null) => (amountMinor === null ? null : formatMoney({ amountMinor, currency }));
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">Escalas</legend>
        {facets.stops.map((facet) => (
          <Option
            key={facet.bucket}
            label={STOPS_LABELS[facet.bucket]}
            checked={filters.stops.includes(facet.bucket)}
            disabled={facet.count === 0}
            price={price(facet.minAmountMinor)}
            onToggle={() => onChange({ ...filters, stops: toggleValue(filters.stops, facet.bucket) })}
          />
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">Aerolíneas</legend>
        {facets.airlines.map((facet) => (
          <Option
            key={facet.code}
            label={facet.name}
            checked={filters.airlines.includes(facet.code)}
            price={price(facet.minAmountMinor)}
            onToggle={() => onChange({ ...filters, airlines: toggleValue(filters.airlines, facet.code) })}
          />
        ))}
      </fieldset>
      {hasActiveFilters(filters) && (
        <button type="button" onClick={() => onChange({ stops: [], airlines: [] })} className="text-sm font-semibold text-brand hover:underline">
          {RESULTS_MESSAGES.clearFilters}
        </button>
      )}
    </div>
  );
};
