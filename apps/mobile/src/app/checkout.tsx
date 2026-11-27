import { fromSearchParams } from '@hamsterapp/feature-flight-search'
import { router, useLocalSearchParams, type Href } from 'expo-router'

import { CheckoutView } from '@/components/Checkout/CheckoutView'

// Checkout (HU-300 a HU-304). Expo Router exige export default en las rutas.
export default function CheckoutScreen() {
  const { oferta, visto, busqueda } = useLocalSearchParams<{ oferta?: string; visto?: string; busqueda?: string }>()
  const search = busqueda ? fromSearchParams(busqueda) : null
  const seen = visto && /^\d+$/.test(visto) ? Number(visto) : null
  const goBack = () => (router.canGoBack() ? router.back() : router.replace((search ? `/vuelos?${busqueda}` : '/') as Href))

  return <CheckoutView offerId={oferta ?? ''} seenTotalMinor={seen} passengerCounts={search?.passengers ?? null} onBack={goBack} />
}
