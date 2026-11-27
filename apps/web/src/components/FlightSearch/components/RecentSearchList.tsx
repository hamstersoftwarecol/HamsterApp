"use client";

import type { RecentSearch } from "@hamsterapp/feature-flight-search";
import { formatPassengerSummary } from "@hamsterapp/feature-flight-search";

type RecentSearchListProps = {
  searches: RecentSearch[];
  onSelect: (search: RecentSearch) => void;
  onClear: () => void;
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** Búsquedas recientes (HU-009): se repiten con un clic y se pueden borrar. */
export const RecentSearchList = ({ searches, onSelect, onClear }: RecentSearchListProps) => {
  if (searches.length === 0) return null;
  return (
    <section aria-labelledby="recientes" className="mt-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="recientes" className="text-lg font-bold">
          Búsquedas recientes
        </h2>
        <button type="button" onClick={onClear} className="text-sm font-semibold text-brand hover:underline">
          Borrar
        </button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {searches.map((search) => {
          const [outbound, inbound] = search.query.legs;
          return (
            <li key={search.savedAt}>
              <button
                type="button"
                onClick={() => onSelect(search)}
                className="w-full rounded-md border border-line bg-surface-000 p-4 text-left transition hover:border-brand"
              >
                <span className="block truncate font-semibold">
                  {search.originLabel} → {search.destinationLabel}
                </span>
                <span className="mt-1 block text-sm text-ink-secondary">
                  {outbound && formatDate(outbound.date)}
                  {inbound ? ` – ${formatDate(inbound.date)}` : " · Solo ida"} ·{" "}
                  {formatPassengerSummary(search.query.passengers, search.query.cabin)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
