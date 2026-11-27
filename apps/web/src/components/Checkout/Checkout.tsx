"use client";

import type { OfferDetail } from "@hamsterapp/core-api-client";
import { formatMoney } from "@hamsterapp/core-utils";
import {
  buildCreateOrderBody,
  isInternationalTrip,
  lastTravelDate,
  priceChange,
  useCheckoutForm,
  useOfferCountdown,
  useOfferDetail,
  usePlaceOrder,
} from "@hamsterapp/feature-checkout";
import { cityName, describeFare, formatTime } from "@hamsterapp/feature-flight-results";
import { localToday } from "@hamsterapp/feature-flight-search";
import Link from "next/link";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { apiClient } from "../FlightResults/hooks/apiClient";
import { PassengerFields } from "./components/PassengerFields";

type CheckoutProps = {
  offerId: string;
  seenTotalMinor: number | null;
  backHref: string;
  passengerCounts: { adults: number; children: number; infants: number } | null;
};

const Notice = ({ tone = "info", title, children }: { tone?: "info" | "warning"; title: string; children?: ReactNode }) => (
  <div role={tone === "warning" ? "alert" : "status"} className={`rounded-lg border p-4 ${tone === "warning" ? "border-danger-ink bg-surface-000" : "border-line bg-brand-soft"}`}>
    <p className="font-semibold">{title}</p>
    {children && <div className="mt-1 text-sm text-ink-secondary">{children}</div>}
  </div>
);

const money = (amountMinor: number, currency: string) => formatMoney({ amountMinor, currency });

const shortDate = (localIso: string) =>
  new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${localIso.slice(0, 10)}T00:00:00Z`));

/** Checkout: HU-300 (revalidar), HU-301 (pasajeros), HU-302 (invitado), HU-303 (desglose) y HU-304 (tiempo restante). */
export const Checkout = ({ offerId, seenTotalMinor, backHref, passengerCounts }: CheckoutProps) => {
  const { state, retry } = useOfferDetail(apiClient, offerId);

  if (state.status === "loading") {
    return (
      <div role="status" aria-live="polite" className="space-y-4">
        <Notice title="Confirmando el precio con la aerolínea…">Tarda unos segundos.</Notice>
        <div className="h-64 animate-pulse rounded-lg border border-line bg-surface-000" />
      </div>
    );
  }
  if (state.status === "gone") {
    return (
      <Notice tone="warning" title="Esta tarifa ya no está disponible">
        <p>{state.message}</p>
        <Link href={backHref} className="mt-3 inline-block font-semibold text-brand hover:underline">
          Volver a los resultados
        </Link>
      </Notice>
    );
  }
  if (state.status === "error") {
    return (
      <Notice tone="warning" title="No pudimos confirmar el precio">
        <p>{state.message}</p>
        <button type="button" onClick={retry} className="mt-3 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-on">
          Intentar de nuevo
        </button>
      </Notice>
    );
  }
  return <CheckoutForm detail={state.data} seenTotalMinor={seenTotalMinor} backHref={backHref} passengerCounts={passengerCounts} />;
};

const CheckoutForm = ({ detail, seenTotalMinor, backHref, passengerCounts }: { detail: OfferDetail } & Omit<CheckoutProps, "offerId">) => {
  const { offer, pricing } = detail;
  const today = localToday();
  const context = useMemo(
    () => ({ today, lastTravelDate: lastTravelDate(offer), international: isInternationalTrip(offer) }),
    [today, offer],
  );
  const counts = passengerCounts ?? { adults: offer.passengerCount, children: 0, infants: 0 };
  const form = useCheckoutForm(counts, context);
  const countdown = useOfferCountdown(offer.expiresAt);
  const change = priceChange(seenTotalMinor, offer.totalAmountMinor);
  const [priceAccepted, setPriceAccepted] = useState(!change.changed);
  const { place, placing, error: orderError } = usePlaceOrder(apiClient);
  const fare = describeFare(offer);
  const expired = countdown?.state === "expired";

  /** Crea la orden y lleva al checkout de Wompi (o a la página de demostración). */
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (placing || !form.submit()) return;
    const order = await place(buildCreateOrderBody(offer.id, form.passengers, form.contact));
    if (order?.checkoutUrl) window.location.assign(order.checkoutUrl);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5">
        {countdown && (
          <div
            role="timer"
            aria-live={countdown.state === "warning" ? "assertive" : "off"}
            className={`sticky top-2 z-10 flex items-center justify-between rounded-lg border px-4 py-3 ${
              countdown.state === "active" ? "border-line bg-surface-000" : "border-danger-ink bg-surface-000"
            }`}
          >
            <span className="text-sm">{expired ? "Esta oferta venció" : "La aerolínea mantiene este precio por"}</span>
            <span className={`font-mono text-lg font-bold tabular-nums ${countdown.state === "active" ? "" : "text-danger-ink"}`}>{countdown.label}</span>
          </div>
        )}

        {offer.providerId === "demo" && (
          <Notice title="Modo demostración">Tarifa y pago de demostración: no es un precio real y no se cobra dinero.</Notice>
        )}

        {expired && (
          <Notice tone="warning" title="Se acabó el tiempo para esta tarifa">
            <p>Busca de nuevo para ver precios actualizados. Los datos que escribiste no se guardaron.</p>
            <Link href={backHref} className="mt-3 inline-block font-semibold text-brand hover:underline">
              Volver a los resultados
            </Link>
          </Notice>
        )}

        {change.changed && !priceAccepted && (
          <Notice tone="warning" title={change.differenceMinor > 0 ? "El precio subió" : "El precio bajó"}>
            <p>
              La aerolínea confirmó {money(offer.totalAmountMinor, offer.currency)} (antes {money(seenTotalMinor ?? 0, offer.currency)}; diferencia de{" "}
              {money(Math.abs(change.differenceMinor), offer.currency)}).
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" onClick={() => setPriceAccepted(true)} className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-on">
                Continuar con el nuevo precio
              </button>
              <Link href={backHref} className="rounded-md border border-line px-4 py-2 text-sm font-semibold">
                Ver otras opciones
              </Link>
            </div>
          </Notice>
        )}

        <fieldset disabled={!priceAccepted || expired} className="space-y-5 disabled:opacity-50">
          <legend className="sr-only">Datos de la compra</legend>
          <h2 className="text-xl font-extrabold">¿Quiénes viajan?</h2>
          {form.passengers.map((passenger, index) => (
            <PassengerFields
              key={passenger.id}
              index={index}
              passenger={passenger}
              errors={form.errors.passengers[passenger.id] ?? {}}
              international={context.international}
              today={today}
              onChange={(changes) => form.updatePassenger(passenger.id, changes)}
            />
          ))}

          <fieldset className="rounded-lg border border-line bg-surface-000 p-4 sm:p-5">
            <legend className="px-1 font-bold">Contacto</legend>
            <p className="mb-4 text-sm text-ink-secondary">No necesitas crear una cuenta: usamos este correo para tu compra.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <ContactField label="Correo" type="email" autoComplete="email" value={form.contact.email} error={form.errors.contact.email} onChange={(email) => form.updateContact({ email })} />
              <ContactField label="Celular" type="tel" autoComplete="tel" value={form.contact.phone} error={form.errors.contact.phone} onChange={(phone) => form.updateContact({ phone })} />
            </div>
          </fieldset>
        </fieldset>
      </div>

      <aside aria-label="Resumen de la compra" className="lg:sticky lg:top-2 lg:self-start">
        <div className="space-y-4 rounded-lg border border-line bg-surface-000 p-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">Tu vuelo</p>
            {offer.itineraries.map((itinerary, index) => {
              const first = itinerary.segments[0];
              const last = itinerary.segments.at(-1);
              if (!first || !last) return null;
              return (
                <p key={index} className="mt-1 text-sm">
                  <span className="font-semibold">{index === 0 ? "Ida" : "Vuelta"}:</span> {cityName(first.origin)} {formatTime(first.departureAt)} → {cityName(last.destination)}{" "}
                  {formatTime(last.arrivalAt)} · {shortDate(first.departureAt)}
                </p>
              );
            })}
            <p className="mt-1 text-sm text-ink-secondary">
              {offer.ownerAirlineName} · Tarifa {fare.name}
            </p>
          </div>

          <ul className="space-y-1 text-sm text-ink-secondary">
            {fare.features.map((feature) => (
              <li key={feature.label}>· {feature.label}</li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-line pt-4 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt>Tiquetes ({offer.passengerCount === 1 ? "1 pasajero" : `${offer.passengerCount} pasajeros`}), impuestos y tasas</dt>
              <dd>{money(pricing.airfareMinor, pricing.currency)}</dd>
            </div>
            {pricing.serviceFeeMinor > 0 && (
              <div className="flex justify-between">
                <dt>Cargo de servicio HamsterApp</dt>
                <dd>{money(pricing.serviceFeeMinor, pricing.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold">
              <dt>Total</dt>
              <dd>{money(pricing.totalMinor, pricing.currency)}</dd>
            </div>
            {pricing.offerCurrency !== "COP" && (
              <p className="text-xs text-ink-secondary">
                La aerolínea cobra {money(pricing.offerTotalMinor, pricing.offerCurrency)}; lo convertimos a pesos con una tasa de{" "}
                {money(Math.round(pricing.fxRate * 100), "COP")} por {pricing.offerCurrency} más {pricing.fxMarginPercent}% de margen cambiario. Pagas en pesos colombianos.
              </p>
            )}
          </dl>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={(event) => form.setAcceptedTerms(event.target.checked)}
              disabled={!priceAccepted || expired}
              className="mt-0.5 size-4 shrink-0 accent-[var(--brand)]"
            />
            <span>
              Acepto las condiciones de la tarifa, los términos de HamsterApp como agencia de viajes y el tratamiento de mis datos según la Ley 1581 de 2012.
            </span>
          </label>
          {form.errors.terms && <p className="text-sm text-danger-ink">{form.errors.terms}</p>}

          <button
            type="submit"
            disabled={!priceAccepted || expired || placing}
            aria-busy={placing}
            className="w-full rounded-md bg-brand px-5 py-3 font-semibold text-brand-on transition hover:brightness-110 disabled:opacity-40"
          >
            {placing ? "Preparando el pago…" : `Pagar ${money(pricing.totalMinor, pricing.currency)}`}
          </button>
          <p className="text-xs text-ink-secondary">Pagas en Wompi con tarjeta, PSE o Nequi. HamsterApp no ve ni guarda los datos de tu tarjeta.</p>
          {orderError && (
            <Notice tone="warning" title={orderError.offerGone ? "Esta tarifa ya no está disponible" : "No pudimos iniciar el pago"}>
              <p>{orderError.message}</p>
              {orderError.offerGone && (
                <Link href={backHref} className="mt-2 inline-block font-semibold text-brand hover:underline">
                  Volver a los resultados
                </Link>
              )}
            </Notice>
          )}
          <p className="text-xs text-ink-secondary">HamsterApp vende el tiquete como agencia de viajes; la aerolínea opera el vuelo.</p>
        </div>
      </aside>
    </form>
  );
};

const ContactField = ({ label, type, autoComplete, value, error, onChange }: { label: string; type: string; autoComplete: string; value: string; error?: string; onChange: (value: string) => void }) => (
  <div>
    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">
      {label}
      <input
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        className={`mt-1 w-full rounded-sm border bg-surface-000 px-3 py-2.5 text-base font-normal normal-case tracking-normal text-ink ${error ? "border-danger-ink" : "border-line"}`}
      />
    </label>
    {error && <p className="mt-1 text-sm text-danger-ink">{error}</p>}
  </div>
);
