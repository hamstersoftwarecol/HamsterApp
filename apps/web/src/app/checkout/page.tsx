import { Checkout } from "@/components/Checkout";
import { fromSearchParams } from "@hamsterapp/feature-flight-search";
import Link from "next/link";
import { Suspense } from "react";

type CheckoutPageProps = PageProps<"/checkout">;

const OFFER_ID = /^[A-Za-z0-9_]{3,80}$/;

const CheckoutContent = async ({ searchParams }: Pick<CheckoutPageProps, "searchParams">) => {
  const params = await searchParams;
  const offerId = typeof params.oferta === "string" ? params.oferta : "";
  const seen = typeof params.visto === "string" && /^\d+$/.test(params.visto) ? Number(params.visto) : null;
  const searchQuery = typeof params.busqueda === "string" ? params.busqueda : "";
  const search = fromSearchParams(searchQuery);
  const backHref = search ? `/vuelos?${searchQuery}` : "/";

  if (!OFFER_ID.test(offerId)) {
    return (
      <div className="rounded-lg border border-line bg-surface-000 p-6">
        <h1 className="text-2xl font-extrabold">No encontramos esta tarifa</h1>
        <p className="mt-2 text-ink-secondary">El enlace está incompleto. Vuelve a elegir el vuelo.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand hover:underline">
          Ir al buscador
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Finaliza tu compra</h1>
        <Link href={backHref} className="font-semibold text-brand hover:underline">
          ‹ Volver a los resultados
        </Link>
      </div>
      <Checkout offerId={offerId} seenTotalMinor={seen} backHref={backHref} passengerCounts={search?.passengers ?? null} />
    </div>
  );
};

// Next.js exige export default en las páginas del App Router.
export default function CheckoutPage({ searchParams }: CheckoutPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-surface-000" aria-label="Cargando checkout" />}>
        <CheckoutContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
