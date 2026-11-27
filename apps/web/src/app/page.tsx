import { FlightSearchForm } from "@/components/FlightSearch";
import { Suspense } from "react";

// Next.js exige export default en las páginas del App Router; es la única excepción a la regla de exports con nombre.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-10 sm:pt-14">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-secondary">Vuelos en pesos colombianos</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
        Encuentra tu vuelo y cómpralo aquí mismo.
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-secondary">
        Precios en vivo de las aerolíneas, con impuestos incluidos y pago con tarjeta, PSE o Nequi.
      </p>
      <div className="mt-8">
        {/* El formulario usa la fecha de hoy del dispositivo; Suspense evita congelarla en el prerender. */}
        <Suspense fallback={<div className="h-56 animate-pulse rounded-lg border border-line bg-surface-000" aria-label="Cargando buscador" />}>
          <FlightSearchForm />
        </Suspense>
      </div>
    </main>
  );
}
