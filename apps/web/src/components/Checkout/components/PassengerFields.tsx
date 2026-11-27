"use client";

import { CHECKOUT_MESSAGES, PASSENGER_TYPE_LABELS, type PassengerDraft, type PassengerErrors } from "@hamsterapp/feature-checkout";
import { useId } from "react";

type PassengerFieldsProps = {
  index: number;
  passenger: PassengerDraft;
  errors: PassengerErrors;
  international: boolean;
  today: string;
  onChange: (changes: Partial<PassengerDraft>) => void;
};

const inputClass = (error?: string) =>
  `w-full rounded-sm border bg-surface-000 px-3 py-2.5 text-base text-ink ${error ? "border-danger-ink" : "border-line"}`;
const labelClass = "mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary";

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} className="mt-1 text-sm text-danger-ink">
      {message}
    </p>
  ) : null;

/** Datos de un pasajero (HU-301): nombre como en el documento, nacimiento, género y pasaporte si el viaje es internacional. */
export const PassengerFields = ({ index, passenger, errors, international, today, onChange }: PassengerFieldsProps) => {
  const id = useId();
  const field = (name: string) => `${id}-${name}`;
  return (
    <fieldset className="rounded-lg border border-line bg-surface-000 p-4 sm:p-5">
      <legend className="px-1 font-bold">
        Pasajero {index + 1} · {PASSENGER_TYPE_LABELS[passenger.type]}
      </legend>
      <p className="mb-4 text-sm text-ink-secondary">{CHECKOUT_MESSAGES.nameWarning}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={field("given")} className={labelClass}>
            Nombres
          </label>
          <input
            id={field("given")}
            autoComplete={index === 0 ? "given-name" : "off"}
            value={passenger.givenName}
            onChange={(event) => onChange({ givenName: event.target.value })}
            aria-invalid={Boolean(errors.givenName)}
            aria-describedby={errors.givenName ? field("given-error") : undefined}
            className={inputClass(errors.givenName)}
          />
          <FieldError id={field("given-error")} message={errors.givenName} />
        </div>
        <div>
          <label htmlFor={field("family")} className={labelClass}>
            Apellidos
          </label>
          <input
            id={field("family")}
            autoComplete={index === 0 ? "family-name" : "off"}
            value={passenger.familyName}
            onChange={(event) => onChange({ familyName: event.target.value })}
            aria-invalid={Boolean(errors.familyName)}
            aria-describedby={errors.familyName ? field("family-error") : undefined}
            className={inputClass(errors.familyName)}
          />
          <FieldError id={field("family-error")} message={errors.familyName} />
        </div>
        <div>
          <label htmlFor={field("born")} className={labelClass}>
            Fecha de nacimiento
          </label>
          <input
            id={field("born")}
            type="date"
            max={today}
            autoComplete={index === 0 ? "bday" : "off"}
            value={passenger.bornOn}
            onChange={(event) => onChange({ bornOn: event.target.value })}
            aria-invalid={Boolean(errors.bornOn)}
            aria-describedby={errors.bornOn ? field("born-error") : undefined}
            className={inputClass(errors.bornOn)}
          />
          <FieldError id={field("born-error")} message={errors.bornOn} />
        </div>
        <fieldset>
          <legend className={labelClass}>Género en el documento</legend>
          <div className="flex gap-2">
            {(
              [
                ["f", "Femenino"],
                ["m", "Masculino"],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className={`flex flex-1 cursor-pointer items-center gap-2 rounded-sm border px-3 py-2.5 ${
                  passenger.gender === value ? "border-brand bg-brand-soft" : errors.gender ? "border-danger-ink" : "border-line"
                }`}
              >
                <input type="radio" name={field("gender")} value={value} checked={passenger.gender === value} onChange={() => onChange({ gender: value })} className="accent-[var(--brand)]" />
                {label}
              </label>
            ))}
          </div>
          <FieldError id={field("gender-error")} message={errors.gender} />
        </fieldset>
        {international && (
          <div className="sm:col-span-2">
            <label htmlFor={field("document")} className={labelClass}>
              Número de pasaporte
            </label>
            <input
              id={field("document")}
              autoComplete="off"
              autoCapitalize="characters"
              value={passenger.documentNumber}
              onChange={(event) => onChange({ documentNumber: event.target.value.toUpperCase() })}
              aria-invalid={Boolean(errors.documentNumber)}
              aria-describedby={errors.documentNumber ? field("document-error") : undefined}
              className={inputClass(errors.documentNumber)}
            />
            <FieldError id={field("document-error")} message={errors.documentNumber} />
          </div>
        )}
      </div>
    </fieldset>
  );
};
