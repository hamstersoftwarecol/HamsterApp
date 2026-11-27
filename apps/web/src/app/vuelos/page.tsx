import { findPlaceByCode } from "@hamsterapp/core-places";
import { formatPassengerSummary, formatPlaceLabel, fromSearchParams } from "@hamsterapp/feature-flight-search";
import Link from "next/link";
import { Suspense } from "react";

type ResultsPageProps = PageProps<"/vuelos">;

const labelFor = (code: string) => {
  const place = findPlaceByCode(code);
  return place ? formatPlaceLabel(place) : code;
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

const SearchSummary = async ({ searchParams }: Pick<ResultsPageProps, "searchParams">) => {
  const raw = await searchParams;
  const params = new URLSearchParams(
    Object.entries(raw).flatMap(([key, value]) => (typeof value === "string" ? [[key, value]] : [])),
  );
  const query = fromSearchParams(params);

  if (!query) {
    return (
      <div className="rounded-lg border border-line bg-surface-000 p-6">
        <h1 className="text-2xl font-extrabold">No pudimos leer esta búsqueda</h1>
        <p className="mt-2 text-ink-secondary">El enlace está incompleto o tiene datos inválidos. Arma la búsqueda de nuevo.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand hover:underline">
          Volver al buscador
        </Link>
      </div>
    );
  }

  const [outbound, inbound] = query.legs;
  return (
    <div className="rounded-lg border border-line bg-surface-000 p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-secondary">Tu búsqueda</p>
      <h1 className="mt-2 text-2xl font-extrabold text-balance sm:text-3xl">
        {outbound && `${labelFor(outbound.origin)} → ${labelFor(outbound.destination)}`}
      </h1>
      <p className="mt-2 text-ink-secondary">
        {outbound && formatDate(outbound.date)}
        {inbound ? ` – ${formatDate(inbound.date)}` : " · Solo ida"} · {formatPassengerSummary(query.passengers, query.cabin)}
      </p>
      <div className="mt-6 rounded-md bg-brand-soft p-4">
        <p className="font-semibold">Los precios en vivo llegan en el sprint 3.</p>
        <p className="mt-1 text-sm text-ink-secondary">
          Esta búsqueda ya se envía con el formato que usará la conexión con las aerolíneas (TE-05).
        </p>
      </div>
      <Link href="/" className="mt-6 inline-block font-semibold text-brand hover:underline">
        Modificar búsqueda
      </Link>
    </div>
  );
};

// Next.js exige export default en las páginas del App Router.
export default function ResultsPage({ searchParams }: ResultsPageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
      <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-surface-000" aria-label="Cargando búsqueda" />}>
        <SearchSummary searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
