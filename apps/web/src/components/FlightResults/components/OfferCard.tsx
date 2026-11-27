"use client";

import {
  arrivalDayOffset,
  cityName,
  formatDuration,
  formatOfferPrice,
  formatStops,
  formatTime,
  itineraryDuration,
  layoversOf,
  stopsOf,
  describeFare,
  RESULTS_MESSAGES,
  type FareFeature,
  type FlightGroup,
  type FlightOffer,
  type Itinerary,
} from "@hamsterapp/feature-flight-results";
import { useId, useState } from "react";

const ItinerarySummary = ({ itinerary, label }: { itinerary: Itinerary; label: string }) => {
  const first = itinerary.segments[0];
  const last = itinerary.segments.at(-1);
  if (!first || !last) return null;
  const dayOffset = arrivalDayOffset(itinerary);
  const stops = stopsOf(itinerary);
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1">
      <span className="col-span-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">{label}</span>
      <div>
        <p className="text-xl font-bold tabular-nums">{formatTime(first.departureAt)}</p>
        <p className="font-mono text-sm text-ink-secondary">{first.origin}</p>
      </div>
      <div className="flex flex-col items-center gap-1 text-sm text-ink-secondary">
        <span>{formatDuration(itineraryDuration(itinerary))}</span>
        <span className="relative h-px w-full bg-line" aria-hidden="true">
          {itinerary.segments.slice(1).map((segment, index) => (
            <span
              key={segment.departureAt}
              className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink-secondary"
              style={{ left: `${((index + 1) / itinerary.segments.length) * 100}%` }}
            />
          ))}
        </span>
        <span className={stops === 0 ? "font-semibold text-brand" : ""}>{formatStops(stops)}</span>
      </div>
      <div className="text-right">
        <p className="text-xl font-bold tabular-nums">
          {formatTime(last.arrivalAt)}
          {dayOffset > 0 && (
            <sup className="ml-0.5 text-xs font-semibold text-brand" title="Llega al día siguiente">
              +{dayOffset}
            </sup>
          )}
        </p>
        <p className="font-mono text-sm text-ink-secondary">{last.destination}</p>
      </div>
    </div>
  );
};

const ItineraryDetail = ({ itinerary, label }: { itinerary: Itinerary; label: string }) => {
  const layovers = layoversOf(itinerary);
  return (
    <div>
      <p className="mb-2 font-semibold">{label}</p>
      <ol className="space-y-3">
        {itinerary.segments.map((segment, index) => {
          const layover = layovers[index];
          return (
            <li key={`${segment.flightNumber}-${segment.departureAt}`}>
              <div className="rounded-md border border-line p-3 text-sm">
                <p className="font-semibold">
                  {formatTime(segment.departureAt)} {cityName(segment.origin)} ({segment.origin}) → {formatTime(segment.arrivalAt)}{" "}
                  {cityName(segment.destination)} ({segment.destination})
                </p>
                <p className="mt-1 text-ink-secondary">
                  {segment.marketingCarrierName} {segment.marketingCarrier} {segment.flightNumber}
                  {segment.operatingCarrierName !== segment.marketingCarrierName && ` · Operado por ${segment.operatingCarrierName}`}
                  {segment.aircraftName && ` · ${segment.aircraftName}`}
                  {segment.durationMinutes !== null && ` · ${formatDuration(segment.durationMinutes)}`}
                </p>
              </div>
              {layover && (
                <div className="mt-2 flex flex-wrap items-center gap-2 pl-3 text-sm">
                  <span className="text-ink-secondary">
                    Escala de {formatDuration(layover.minutes)} en {cityName(layover.airport)}
                  </span>
                  {layover.isLong && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold">Escala larga</span>}
                  {layover.overnight && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold">Conexión nocturna</span>}
                  {layover.changesAirport && (
                    <span className="rounded-full border border-danger-ink px-2 py-0.5 text-xs font-semibold text-danger-ink">
                      Cambias de aeropuerto
                    </span>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const FEATURE_ICON: Record<FareFeature["tone"], string> = { yes: "✓", partial: "◐", no: "✕", unknown: "?" };

const FareOption = ({ offer, onChoose, disabled }: { offer: FlightOffer; onChoose: () => void; disabled: boolean }) => {
  const fare = describeFare(offer);
  return (
    <li className="flex flex-col gap-3 rounded-md border border-line p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-semibold">{fare.name}</p>
        <ul className="mt-1 grid gap-x-4 gap-y-0.5 text-sm text-ink-secondary sm:grid-cols-2">
          {fare.features.map((feature) => (
            <li key={feature.label} className="flex gap-1.5">
              <span aria-hidden="true" className={feature.tone === "yes" ? "text-brand" : feature.tone === "no" ? "text-danger-ink" : ""}>
                {FEATURE_ICON[feature.tone]}
              </span>
              {feature.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        <p className="text-lg font-extrabold tabular-nums">{formatOfferPrice(offer)}</p>
        <button
          type="button"
          onClick={onChoose}
          disabled={disabled}
          aria-label={`Elegir tarifa ${fare.name} por ${formatOfferPrice(offer)}`}
          className="rounded-md bg-brand px-5 py-2 text-sm font-semibold text-brand-on transition hover:brightness-110 disabled:opacity-40"
        >
          {RESULTS_MESSAGES.chooseFare}
        </button>
      </div>
    </li>
  );
};

type OfferCardProps = { group: FlightGroup; expired: boolean; onChoose: (offer: FlightOffer) => void };

/** Vuelo (HU-020) con sus tarifas (HU-029), detalle desplegable (HU-028) y paso al checkout (HU-030). */
export const OfferCard = ({ group, expired, onChoose }: OfferCardProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const detailId = useId();
  const offer = group.lead;
  const cheapest = group.options[0] ?? offer;
  const labels = offer.itineraries.length > 1 ? ["Ida", "Vuelta"] : ["Ida"];

  return (
    <article className={`rounded-lg border border-line bg-surface-000 shadow-sm ${expired ? "opacity-60" : ""}`} aria-label={`${offer.ownerAirlineName}, desde ${formatOfferPrice(cheapest)}`}>
      <div className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:p-5">
        <div className="space-y-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex size-7 items-center justify-center rounded-md bg-brand-soft font-mono text-xs" aria-hidden="true">
              {offer.ownerAirline}
            </span>
            {offer.ownerAirlineName}
          </p>
          {offer.itineraries.map((itinerary, index) => (
            <ItinerarySummary key={index} itinerary={itinerary} label={labels[index] ?? `Tramo ${index + 1}`} />
          ))}
        </div>
        <div className="flex flex-row items-end justify-between gap-3 border-t border-line pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="sm:text-right">
            {group.options.length > 1 && <p className="text-xs text-ink-secondary">desde</p>}
            <p className="text-2xl font-extrabold tabular-nums">{formatOfferPrice(cheapest)}</p>
            <p className="max-w-40 text-xs text-ink-secondary">{RESULTS_MESSAGES.totalLabel(offer.passengerCount)}</p>
            {expired && <p className="mt-1 text-xs font-semibold text-danger-ink">{RESULTS_MESSAGES.expiredTitle}</p>}
          </div>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailId}
            onClick={() => setIsOpen((open) => !open)}
            className="rounded-md border border-line px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand-soft"
          >
            {isOpen ? "Ocultar" : `Ver ${RESULTS_MESSAGES.fareOptions(group.options.length)} y detalle`}
          </button>
        </div>
      </div>
      {isOpen && (
        <div id={detailId} className="space-y-5 border-t border-line p-4 sm:p-5">
          <section aria-label="Tarifas">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">Elige tu tarifa</p>
            <ul className="space-y-2">
              {group.options.map((option) => (
                <FareOption key={option.id} offer={option} disabled={expired} onChoose={() => onChoose(option)} />
              ))}
            </ul>
          </section>
          <div className="grid gap-5 md:grid-cols-2">
            {offer.itineraries.map((itinerary, index) => (
              <ItineraryDetail key={index} itinerary={itinerary} label={labels[index] ?? `Tramo ${index + 1}`} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
