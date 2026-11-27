import { OrderResult } from "@/components/OrderResult";
import Link from "next/link";
import { Suspense } from "react";

type ResultPageProps = PageProps<"/pago/resultado">;

const REFERENCE = /^HMS-[A-Z0-9]{8}$/;
const TRANSACTION_ID = /^[A-Za-z0-9_-]{3,80}$/;

const ResultContent = async ({ searchParams }: Pick<ResultPageProps, "searchParams">) => {
  const params = await searchParams;
  const reference = typeof params.referencia === "string" ? params.referencia : "";
  // Wompi agrega ?id=<transacción> a la URL de regreso.
  const transactionId = typeof params.id === "string" && TRANSACTION_ID.test(params.id) ? params.id : undefined;

  if (!REFERENCE.test(reference)) {
    return (
      <div className="rounded-lg border border-line bg-surface-000 p-6">
        <h1 className="text-2xl font-extrabold">No encontramos esta compra</h1>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand hover:underline">
          Ir al buscador
        </Link>
      </div>
    );
  }
  return <OrderResult reference={reference} transactionId={transactionId} />;
};

// Next.js exige export default en las páginas del App Router.
export default function PaymentResultPage({ searchParams }: ResultPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-surface-000" aria-label="Cargando" />}>
        <ResultContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
