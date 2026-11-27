"use client";

import type { Order } from "@hamsterapp/core-api-client";
import { formatMoney } from "@hamsterapp/core-utils";
import { describeOrderStatus, isOrderPending, useOrderStatus } from "@hamsterapp/feature-checkout";
import { cityName, formatTime } from "@hamsterapp/feature-flight-results";
import Link from "next/link";
import { apiClient } from "../FlightResults/hooks/apiClient";

const TONE_STYLES = {
  success: "border-brand bg-brand-soft",
  pending: "border-line bg-surface-000",
  error: "border-danger-ink bg-surface-000",
} as const;

const longDate = (localIso: string) =>
  new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${localIso.slice(0, 10)}T00:00:00Z`));

/** Confirmación de la compra (HU-305): concilia el pago al volver de Wompi y sigue el estado hasta la emisión. */
export const OrderResult = ({ reference, transactionId }: { reference: string; transactionId?: string }) => {
  const state = useOrderStatus(apiClient, reference, transactionId);

  if (state.status === "loading") {
    return (
      <div role="status" className="rounded-lg border border-line bg-surface-000 p-6">
        <p className="font-semibold">Consultando tu pago…</p>
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div role="alert" className="rounded-lg border border-danger-ink bg-surface-000 p-6">
        <p className="font-semibold">{state.notFound ? "No encontramos esa compra" : "No pudimos consultar tu compra"}</p>
        <p className="mt-1 text-sm text-ink-secondary">{state.notFound ? "Revisa el enlace del correo de confirmación." : state.message}</p>
      </div>
    );
  }
  return <OrderSummary order={state.order} />;
};

const OrderSummary = ({ order }: { order: Order }) => {
  const copy = describeOrderStatus(order);
  const pending = isOrderPending(order.status);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section aria-live="polite" className={`rounded-lg border p-6 ${TONE_STYLES[copy.tone]}`}>
        <div className="flex items-center gap-3">
          {pending && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />}
          <h1 className="text-2xl font-extrabold">{copy.title}</h1>
        </div>
        <p className="mt-2 text-ink-secondary">{copy.body}</p>

        {order.bookingReference && (
          <div className="mt-5 inline-block rounded-lg border border-line bg-surface-000 px-5 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">Código de reserva</p>
            <p className="font-mono text-3xl font-bold tracking-widest">{order.bookingReference}</p>
          </div>
        )}

        {order.isDemo && <p className="mt-4 text-sm text-ink-secondary">Compra de demostración: no se cobró dinero y el código no sirve para volar.</p>}

        <div className="mt-6 flex flex-wrap gap-3">
          {order.checkoutUrl && order.status === "awaiting_payment" && (
            <a href={order.checkoutUrl} className="rounded-md border border-line bg-surface-000 px-4 py-2 text-sm font-semibold">
              Volver a la página de pago
            </a>
          )}
          {!pending && (
            <Link href="/" className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-on">
              {copy.tone === "success" ? "Buscar otro vuelo" : "Buscar de nuevo"}
            </Link>
          )}
        </div>
      </section>

      <aside aria-label="Detalle de la compra" className="space-y-4 rounded-lg border border-line bg-surface-000 p-5 lg:self-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">Orden</p>
          <p className="font-mono font-semibold">{order.reference}</p>
        </div>
        {order.offer.itineraries.map((itinerary, index) => {
          const first = itinerary.segments[0];
          const last = itinerary.segments.at(-1);
          if (!first || !last) return null;
          return (
            <div key={index} className="text-sm">
              <p className="font-semibold">
                {index === 0 ? "Ida" : "Vuelta"}: {cityName(first.origin)} → {cityName(last.destination)}
              </p>
              <p className="text-ink-secondary">
                {longDate(first.departureAt)} · {formatTime(first.departureAt)} – {formatTime(last.arrivalAt)} · {order.offer.ownerAirlineName}
              </p>
            </div>
          );
        })}
        <ul className="space-y-1 border-t border-line pt-3 text-sm">
          {order.passengers.map((passenger, index) => (
            <li key={index}>{passenger.fullName}</li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-line pt-3 font-extrabold tabular-nums">
          <span>Total pagado</span>
          <span>{formatMoney({ amountMinor: order.pricing.totalMinor, currency: order.pricing.currency })}</span>
        </div>
      </aside>
    </div>
  );
};
