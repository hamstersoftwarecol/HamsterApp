"use client";

import { formatMoney } from "@hamsterapp/core-utils";
import {
  NO_FILTERS,
  RESULTS_MESSAGES,
  STOPS_LABELS,
  TIME_WINDOWS,
  TIME_WINDOW_LABELS,
  formatDuration,
  hasActiveFilters,
  toggleValue,
  type AirlineFacet,
  type Range,
  type ResultFilters,
  type StopsFacet,
  type TimeFilters,
} from "@hamsterapp/feature-flight-results";
import { useId } from "react";

type Facets = { stops: StopsFacet[]; airlines: AirlineFacet[]; price: Range | null; duration: Range | null; hasReturn: boolean };

type FiltersPanelProps = {
  filters: ResultFilters;
  onChange: (filters: ResultFilters) => void;
  facets: Facets;
  currency: string;
};

const legendClass = "mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary";

const Option = ({ checked, disabled, label, hint, onToggle }: { checked: boolean; disabled?: boolean; label: string; hint: string | null; onToggle: () => void }) => (
  <label className={`flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-surface-100 ${disabled ? "cursor-not-allowed opacity-40" : ""}`}>
    <input type="checkbox" checked={checked} disabled={disabled} onChange={onToggle} className="size-4 shrink-0 accent-[var(--brand)]" />
    <span className="min-w-0 flex-1">
      <span className="block">{label}</span>
      {hint && <span className="block text-xs text-ink-secondary tabular-nums">{hint}</span>}
    </span>
  </label>
);

const TimeGroup = ({ title, field, filters, onChange }: { title: string; field: keyof TimeFilters; filters: ResultFilters; onChange: (filters: ResultFilters) => void }) => (
  <fieldset>
    <legend className={legendClass}>{title}</legend>
    <div className="grid grid-cols-2 gap-1">
      {TIME_WINDOWS.map((window) => (
        <Option
          key={window}
          label={TIME_WINDOW_LABELS[window].label}
          hint={TIME_WINDOW_LABELS[window].range}
          checked={filters.times[field].includes(window)}
          onToggle={() => onChange({ ...filters, times: { ...filters.times, [field]: toggleValue(filters.times[field], window) } })}
        />
      ))}
    </div>
  </fieldset>
);

const RangeFilter = ({ label, range, value, format, onChange }: { label: string; range: Range; value: number | null; format: (value: number) => string; onChange: (value: number | null) => void }) => {
  const id = useId();
  const current = value ?? range.max;
  return (
    <div>
      <label htmlFor={id} className={`${legendClass} flex justify-between`}>
        <span>{label}</span>
        <span className="normal-case tracking-normal text-ink">{value === null ? "Sin límite" : `Hasta ${format(current)}`}</span>
      </label>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={Math.max(1, Math.round((range.max - range.min) / 50))}
        value={current}
        aria-valuetext={value === null ? "Sin límite" : `Hasta ${format(current)}`}
        onChange={(event) => {
          const next = Number(event.target.value);
          onChange(next >= range.max ? null : next);
        }}
        className="w-full accent-[var(--brand)]"
      />
      <div className="flex justify-between text-xs text-ink-secondary tabular-nums">
        <span>{format(range.min)}</span>
        <span>{format(range.max)}</span>
      </div>
    </div>
  );
};

/** Filtros: escalas (HU-023), aerolínea (HU-024), horarios (HU-025), precio y duración (HU-026). */
export const FiltersPanel = ({ filters, onChange, facets, currency }: FiltersPanelProps) => {
  const money = (amountMinor: number) => formatMoney({ amountMinor, currency });
  const price = (amountMinor: number | null) => (amountMinor === null ? null : `desde ${money(amountMinor)}`);
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className={legendClass}>Escalas</legend>
        {facets.stops.map((facet) => (
          <Option
            key={facet.bucket}
            label={STOPS_LABELS[facet.bucket]}
            checked={filters.stops.includes(facet.bucket)}
            disabled={facet.count === 0}
            hint={price(facet.minAmountMinor)}
            onToggle={() => onChange({ ...filters, stops: toggleValue(filters.stops, facet.bucket) })}
          />
        ))}
      </fieldset>
      {facets.price && facets.price.max > facets.price.min && (
        <RangeFilter label="Precio" range={facets.price} value={filters.maxPriceMinor} format={money} onChange={(maxPriceMinor) => onChange({ ...filters, maxPriceMinor })} />
      )}
      {facets.duration && facets.duration.max > facets.duration.min && (
        <RangeFilter label="Duración total" range={facets.duration} value={filters.maxDurationMinutes} format={formatDuration} onChange={(maxDurationMinutes) => onChange({ ...filters, maxDurationMinutes })} />
      )}
      <TimeGroup title="Salida de la ida" field="outboundDeparture" filters={filters} onChange={onChange} />
      <TimeGroup title="Llegada de la ida" field="outboundArrival" filters={filters} onChange={onChange} />
      {facets.hasReturn && <TimeGroup title="Salida de la vuelta" field="returnDeparture" filters={filters} onChange={onChange} />}
      <fieldset>
        <legend className={legendClass}>Aerolíneas</legend>
        {facets.airlines.map((facet) => (
          <Option
            key={facet.code}
            label={facet.name}
            checked={filters.airlines.includes(facet.code)}
            hint={price(facet.minAmountMinor)}
            onToggle={() => onChange({ ...filters, airlines: toggleValue(filters.airlines, facet.code) })}
          />
        ))}
      </fieldset>
      {hasActiveFilters(filters) && (
        <button type="button" onClick={() => onChange(NO_FILTERS)} className="text-sm font-semibold text-brand hover:underline">
          {RESULTS_MESSAGES.clearFilters}
        </button>
      )}
    </div>
  );
};
