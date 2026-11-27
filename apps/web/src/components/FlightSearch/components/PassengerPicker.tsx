"use client";

import type { CabinClass, Passengers } from "@hamsterapp/core-types";
import {
  CABIN_LABELS,
  PASSENGER_LABELS,
  formatPassengerSummary,
  type PassengerKind,
  type passengerLimits,
} from "@hamsterapp/feature-flight-search";
import { useEffect, useId, useRef, useState } from "react";
import { Button, Stepper } from "../../ui";

type PassengerPickerProps = {
  passengers: Passengers;
  cabin: CabinClass;
  limits: ReturnType<typeof passengerLimits>;
  onChangePassengers: (kind: PassengerKind, delta: 1 | -1) => void;
  onChangeCabin: (cabin: CabinClass) => void;
  error?: string;
};

const KINDS: PassengerKind[] = ["adults", "children", "infants"];

/** Pasajeros y cabina (HU-006) en un panel desplegable. */
export const PassengerPicker = ({ passengers, cabin, limits, onChangePassengers, onChangeCabin, error }: PassengerPickerProps) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (event instanceof MouseEvent && containerRef.current?.contains(event.target as Node)) return;
      setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative min-w-0 lg:w-60">
      <span id={`${id}-label`} className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">
        Pasajeros y cabina
      </span>
      <button
        type="button"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        onClick={() => setIsOpen((open) => !open)}
        className={`w-full rounded-sm border bg-surface-000 px-3 py-3 text-left text-base font-semibold ${error ? "border-danger-ink" : "border-line"}`}
      >
        <span id={`${id}-value`}>{formatPassengerSummary(passengers, cabin)}</span>
      </button>
      {error && <p className="mt-1 text-sm text-danger-ink">{error}</p>}
      {isOpen && (
        <div
          id={`${id}-panel`}
          role="dialog"
          aria-label="Pasajeros y cabina"
          className="absolute right-0 top-full z-20 mt-1 w-[min(22rem,calc(100vw-2rem))] rounded-md border border-line bg-surface-000 p-4 shadow-lg"
        >
          <div className="divide-y divide-line">
            {KINDS.map((kind) => (
              <Stepper
                key={kind}
                label={PASSENGER_LABELS[kind].title}
                hint={PASSENGER_LABELS[kind].hint}
                value={passengers[kind]}
                canDecrement={limits[kind].canDecrement}
                canIncrement={limits[kind].canIncrement}
                onDecrement={() => onChangePassengers(kind, -1)}
                onIncrement={() => onChangePassengers(kind, 1)}
              />
            ))}
          </div>
          <label htmlFor={`${id}-cabina`} className="mb-1 mt-4 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">
            Cabina
          </label>
          <select
            id={`${id}-cabina`}
            value={cabin}
            onChange={(event) => onChangeCabin(event.target.value as CabinClass)}
            className="w-full rounded-sm border border-line bg-surface-000 px-3 py-2.5 font-semibold text-ink"
          >
            {(Object.keys(CABIN_LABELS) as CabinClass[]).map((value) => (
              <option key={value} value={value}>
                {CABIN_LABELS[value]}
              </option>
            ))}
          </select>
          <Button className="mt-4 w-full" onClick={() => setIsOpen(false)}>
            Listo
          </Button>
        </div>
      )}
    </div>
  );
};
