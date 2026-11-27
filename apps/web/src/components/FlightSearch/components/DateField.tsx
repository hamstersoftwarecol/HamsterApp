"use client";

import { useId } from "react";

type DateFieldProps = {
  label: string;
  value: string | null;
  min: string;
  onChange: (date: string | null) => void;
  error?: string;
  disabled?: boolean;
};

export const DateField = ({ label, value, min, onChange, error, disabled }: DateFieldProps) => {
  const id = useId();
  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">
        {label}
      </label>
      <input
        id={id}
        type="date"
        min={min}
        value={value ?? ""}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value || null)}
        className={`w-full rounded-sm border bg-surface-000 px-3 py-3 text-base font-semibold text-ink disabled:opacity-40 ${
          error ? "border-danger-ink" : "border-line"
        }`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger-ink">
          {error}
        </p>
      )}
    </div>
  );
};
