"use client";

import { formatMoney } from "@hamsterapp/core-utils";
import { SORT_LABELS, formatDuration, sortSummaries, type FlightOffer, type SortMode } from "@hamsterapp/feature-flight-results";

type SortTabsProps = { offers: FlightOffer[]; value: SortMode; onChange: (mode: SortMode) => void };

/** Pestañas de orden (HU-022) con el precio y la duración del primer resultado de cada una. */
export const SortTabs = ({ offers, value, onChange }: SortTabsProps) => (
  <div role="radiogroup" aria-label="Ordenar resultados" className="grid grid-cols-3 overflow-hidden rounded-lg border border-line bg-surface-000">
    {sortSummaries(offers).map(({ mode, top }) => {
      const selected = mode === value;
      return (
        <button
          key={mode}
          type="button"
          role="radio"
          aria-checked={selected}
          onClick={() => onChange(mode)}
          className={`border-b-2 px-3 py-3 text-left transition ${selected ? "border-brand bg-brand-soft" : "border-transparent hover:bg-surface-100"}`}
        >
          <span className="block text-sm font-semibold">{SORT_LABELS[mode]}</span>
          {top && (
            <span className="block text-xs text-ink-secondary tabular-nums">
              {formatMoney({ amountMinor: top.amountMinor, currency: top.currency })} · {formatDuration(top.durationMinutes)}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
