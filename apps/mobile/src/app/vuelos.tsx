import { findPlaceByCode } from '@hamsterapp/core-places'
import { formatPassengerSummary, formatPlaceLabel, fromSearchParams, toSearchParams } from '@hamsterapp/feature-flight-search'
import { Button, Card, FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { router, useLocalSearchParams } from 'expo-router'
import { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { FlightResultsView } from '@/components/FlightResults'
import { formatShortDate } from '@/components/FlightSearch/hooks/dates'

const labelFor = (code: string) => {
  const place = findPlaceByCode(code)
  return place ? formatPlaceLabel(place) : code
}

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'))

// Expo Router exige export default en las rutas.
export default function ResultsScreen() {
  const theme = useThemeColors()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<Record<string, string>>()
  const paramsKey = JSON.stringify(params)
  const query = useMemo(
    () => fromSearchParams(new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))),
    // La búsqueda solo cambia si cambian los parámetros.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paramsKey],
  )
  const [outbound, inbound] = query?.legs ?? []

  if (!query || !outbound || query.tripType === 'multi_city') {
    return (
      <View style={[styles.fallback, { paddingTop: insets.top + 24, backgroundColor: theme.surface100 }]}>
        <Card>
          <Text style={[styles.title, { color: theme.ink }]}>No pudimos leer esta búsqueda</Text>
          <Text style={[styles.meta, { color: theme.inkSecondary }]}>Arma la búsqueda de nuevo.</Text>
          <Button label="Volver al buscador" variant="secondary" onPress={goBack} />
        </Card>
      </View>
    )
  }

  const header = (
    <View style={[styles.summary, { paddingTop: insets.top + 12 }]}>
      <Text style={[styles.back, { color: theme.brand }]} onPress={goBack} accessibilityRole="link">
        ‹ Modificar búsqueda
      </Text>
      <Text style={[styles.title, { color: theme.ink }]}>
        {labelFor(outbound.origin)} → {labelFor(outbound.destination)}
      </Text>
      <Text style={[styles.meta, { color: theme.inkSecondary }]}>
        {formatShortDate(outbound.date)}
        {inbound ? ` – ${formatShortDate(inbound.date)}` : ' · Solo ida'} · {formatPassengerSummary(query.passengers, query.cabin)}
      </Text>
    </View>
  )

  return <FlightResultsView query={{ ...query, tripType: query.tripType }} header={header} searchParams={toSearchParams(query)} />
}

const styles = StyleSheet.create({
  fallback: { flex: 1, paddingHorizontal: 16 },
  summary: { gap: 4 },
  back: { fontFamily: FONTS.semibold, fontSize: 15, marginBottom: 8 },
  title: { fontFamily: FONTS.extrabold, fontSize: 24, lineHeight: 28 },
  meta: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
})
