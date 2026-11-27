"use client";

import {
  MESSAGES,
  toSearchParams,
  useFlightSearchForm,
  useRecentSearches,
  type FormTripType,
} from "@hamsterapp/feature-flight-search";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button, SegmentedControl } from "../ui";
import { DateField } from "./components/DateField";
import { PassengerPicker } from "./components/PassengerPicker";
import { PlaceCombobox } from "./components/PlaceCombobox";
import { RecentSearchList } from "./components/RecentSearchList";
import { browserStorage } from "./hooks/browserStorage";
import { useNearestAirport } from "./hooks/useNearestAirport";

const TRIP_TYPES: { value: FormTripType; label: string }[] = [
  { value: "round_trip", label: "Ida y vuelta" },
  { value: "one_way", label: "Solo ida" },
];

/** Formulario de búsqueda de vuelos: HU-001, HU-002, HU-004, HU-006, HU-009 y HU-011. */
export const FlightSearchForm = () => {
  const router = useRouter();
  const { state, dispatch, errors, limits, today, submit, loadRecent } = useFlightSearchForm();
  const { recentSearches, saveRecentSearch, clearRecentSearches } = useRecentSearches(browserStorage);
  const nearest = useNearestAirport((place) => dispatch({ type: "setOrigin", place }), state.origin === null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = submit();
    if (!result.ok) return;
    saveRecentSearch(result.recent);
    router.push(`/vuelos?${toSearchParams(result.recent.query)}`);
  };

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="rounded-lg border border-line bg-surface-000 p-4 shadow-sm sm:p-6">
        <SegmentedControl
          label="Tipo de viaje"
          options={TRIP_TYPES}
          value={state.tripType}
          onChange={(tripType) => dispatch({ type: "setTripType", tripType })}
        />

        <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <PlaceCombobox
                label="Desde"
                placeholder="Ciudad o aeropuerto"
                value={state.origin}
                onChange={(place) => dispatch({ type: "setOrigin", place })}
                error={errors.origin}
              />
              <div className="flex min-h-5 flex-col items-start gap-0.5 text-sm" aria-live="polite">
                {nearest.status.state === "locating" ? (
                  <span className="text-ink-secondary">{MESSAGES.locating}</span>
                ) : (
                  <button type="button" onClick={nearest.locate} className="whitespace-nowrap font-semibold text-brand hover:underline">
                    ◎ {MESSAGES.useMyLocation}
                  </button>
                )}
                {nearest.status.state === "error" && <span className="text-ink-secondary">{nearest.status.message}</span>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: "swap" })}
              aria-label="Intercambiar origen y destino"
              className="flex size-10 shrink-0 items-center justify-center self-center rounded-full border border-line bg-surface-000 text-lg text-brand transition hover:bg-brand-soft sm:mt-6"
            >
              ⇄
            </button>
            <PlaceCombobox
              label="Hacia"
              placeholder="Ciudad o aeropuerto"
              value={state.destination}
              onChange={(place) => dispatch({ type: "setDestination", place })}
              error={errors.destination}
            />
          </div>

          <div className="flex min-w-0 gap-2 lg:w-80">
            <DateField
              label="Salida"
              value={state.departureDate}
              min={today}
              onChange={(date) => dispatch({ type: "setDepartureDate", date })}
              error={errors.departureDate}
            />
            {state.tripType === "round_trip" && (
              <DateField
                label="Regreso"
                value={state.returnDate}
                min={state.departureDate ?? today}
                onChange={(date) => dispatch({ type: "setReturnDate", date })}
                error={errors.returnDate}
              />
            )}
          </div>

          <PassengerPicker
            passengers={state.passengers}
            cabin={state.cabin}
            limits={limits}
            onChangePassengers={(kind, delta) => dispatch({ type: "changePassengers", kind, delta })}
            onChangeCabin={(cabin) => dispatch({ type: "setCabin", cabin })}
            error={errors.passengers}
          />

          <Button type="submit" className="lg:mt-5 lg:self-start">
            Buscar vuelos
          </Button>
        </div>
      </form>

      <RecentSearchList searches={recentSearches} onSelect={loadRecent} onClear={clearRecentSearches} />
    </>
  );
};
