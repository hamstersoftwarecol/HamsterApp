import { findPlaceByCode } from "@hamsterapp/core-places";
import { formatPassengerSummary, formatPlaceLabel, fromSearchParams, toSearchParams } from "@hamsterapp/feature-flight-search";
import { FlightResults } from "@/components/FlightResults";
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
  if (query.tripType === "multi_city") return null;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-line bg-surface-000 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-secondary">Tu búsqueda</p>
          <h1 className="mt-1 text-2xl font-extrabold text-balance sm:text-3xl">
            {outbound && `${labelFor(outbound.origin)} → ${labelFor(outbound.destination)}`}
          </h1>
          <p className="mt-1 text-ink-secondary">
            {outbound && formatDate(outbound.date)}
            {inbound ? ` – ${formatDate(inbound.date)}` : " · Solo ida"} · {formatPassengerSummary(query.passengers, query.cabin)}
          </p>
        </div>
        <Link href="/" className="font-semibold text-brand hover:underline">
          Modificar búsqueda
        </Link>
      </div>
      <FlightResults query={{ ...query, tripType: query.tripType }} searchParams={toSearchParams(query)} />
    </div>
  );
};

// Next.js exige export default en las páginas del App Router.
export default function ResultsPage({ searchParams }: ResultsPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-surface-000" aria-label="Cargando búsqueda" />}>
        <SearchSummary searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
