// Prueba de concepto SP-01: busca rutas colombianas en Duffel y reporta precio, latencia y aerolíneas.
// Uso: DUFFEL_ACCESS_TOKEN=duffel_test_... pnpm --filter @hamsterapp/backend poc:duffel
import { createDuffelClient, searchDuffelFlights } from '../src/providers/duffel/searchDuffelFlights.js';

const ROUTES = [
  { origin: 'BOG', destination: 'MDE' },
  { origin: 'BOG', destination: 'CTG' },
  { origin: 'CLO', destination: 'BOG' },
  { origin: 'BOG', destination: 'MIA' },
];

const addDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

const main = async () => {
  const token = process.env.DUFFEL_ACCESS_TOKEN;
  if (!token) {
    console.error('Falta DUFFEL_ACCESS_TOKEN. Crea un token de prueba en el panel de Duffel (modo test).');
    process.exit(1);
  }
  const client = createDuffelClient(token);
  const departureDate = addDays(21);
  const returnDate = addDays(26);

  for (const route of ROUTES) {
    const startedAt = performance.now();
    try {
      const offers = await searchDuffelFlights(client, {
        legs: [
          { ...route, date: departureDate },
          { origin: route.destination, destination: route.origin, date: returnDate },
        ],
        passengers: { adults: 1, children: 0, infants: 0 },
      });
      const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
      const airlines = [...new Set(offers.map((offer) => offer.ownerAirline))].sort();
      const cheapest = offers[0];
      console.log(`\n${route.origin}–${route.destination} (${departureDate} / ${returnDate}): ${offers.length} ofertas en ${seconds} s`);
      console.log(`  Aerolíneas: ${airlines.join(', ') || 'ninguna'}`);
      if (cheapest) console.log(`  Más barata: ${(cheapest.totalAmountMinor / 100).toFixed(2)} ${cheapest.currency} (${cheapest.ownerAirline}), expira ${cheapest.expiresAt}`);
    } catch (error) {
      console.error(`\n${route.origin}–${route.destination}: error`, error instanceof Error ? error.message : error);
    }
  }
};

await main();
