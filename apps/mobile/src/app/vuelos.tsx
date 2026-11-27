import { findPlaceByCode } from '@hamsterapp/core-places'
import { formatPassengerSummary, formatPlaceLabel, fromSearchParams } from '@hamsterapp/feature-flight-search'
import { Button, Card, FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { router, useLocalSearchParams } from 'expo-router'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { formatShortDate } from '@/components/FlightSearch/hooks/dates'

const labelFor = (code: string) => {
  const place = findPlaceByCode(code)
  return place ? formatPlaceLabel(place) : code
}

// Resultados provisionales: los precios en vivo llegan en el sprint 3. Expo Router exige export default.
export default function ResultsScreen() {
  const theme = useThemeColors()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<Record<string, string>>()
  const query = fromSearchParams(
    new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === 'string')),
  )
  const [outbound, inbound] = query?.legs ?? []

  return (
    <ScrollView style={{ backgroundColor: theme.surface100 }} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}>
      <Card>
        {query && outbound ? (
          <>
            <Text style={[styles.eyebrow, { color: theme.inkSecondary }]}>TU BÚSQUEDA</Text>
            <Text style={[styles.title, { color: theme.ink }]}>
              {labelFor(outbound.origin)} → {labelFor(outbound.destination)}
            </Text>
            <Text style={[styles.meta, { color: theme.inkSecondary }]}>
              {formatShortDate(outbound.date)}
              {inbound ? ` – ${formatShortDate(inbound.date)}` : ' · Solo ida'} · {formatPassengerSummary(query.passengers, query.cabin)}
            </Text>
            <View style={[styles.notice, { backgroundColor: theme.brandSoft }]}>
              <Text style={[styles.noticeTitle, { color: theme.ink }]}>Los precios en vivo llegan en el sprint 3.</Text>
              <Text style={[styles.meta, { color: theme.inkSecondary }]}>
                Esta búsqueda ya usa el formato de la conexión con las aerolíneas (TE-05).
              </Text>
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.title, { color: theme.ink }]}>No pudimos leer esta búsqueda</Text>
            <Text style={[styles.meta, { color: theme.inkSecondary }]}>Arma la búsqueda de nuevo.</Text>
          </>
        )}
        <Button label="Modificar búsqueda" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 48 },
  eyebrow: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 2.5 },
  title: { fontFamily: FONTS.extrabold, fontSize: 26, lineHeight: 30 },
  meta: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  notice: { borderRadius: 12, padding: 14, gap: 4 },
  noticeTitle: { fontFamily: FONTS.semibold, fontSize: 15 },
})
