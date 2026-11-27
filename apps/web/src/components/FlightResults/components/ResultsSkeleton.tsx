"use client";

import { RESULTS_MESSAGES } from "@hamsterapp/feature-flight-results";
import { useEffect, useState } from "react";

const STEP_MS = 1200;

/** Carga con progreso (HU-021): mensajes que avanzan y tarjetas de esqueleto con la forma del resultado. */
export const ResultsSkeleton = () => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((value) => Math.min(value + 1, RESULTS_MESSAGES.loadingSteps.length - 1)), STEP_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <div className="rounded-lg border border-line bg-surface-000 p-4">
        <p className="font-semibold">{RESULTS_MESSAGES.loadingTitle}</p>
        <p className="text-sm text-ink-secondary">{RESULTS_MESSAGES.loadingSteps[step]}</p>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${((step + 1) / RESULTS_MESSAGES.loadingSteps.length) * 90}%` }} />
        </div>
      </div>
      {[0, 1, 2].map((index) => (
        <div key={index} className="animate-pulse rounded-lg border border-line bg-surface-000 p-5" aria-hidden="true">
          <div className="h-4 w-32 rounded bg-line" />
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="h-8 w-20 rounded bg-line" />
            <div className="h-2 flex-1 rounded bg-line" />
            <div className="h-8 w-20 rounded bg-line" />
            <div className="h-8 w-24 rounded bg-line" />
          </div>
        </div>
      ))}
    </div>
  );
};
