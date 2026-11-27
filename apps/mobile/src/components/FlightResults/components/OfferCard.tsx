import {
  RESULTS_MESSAGES,
  arrivalDayOffset,
  cityName,
  formatDuration,
  formatOfferPrice,
  formatStops,
  formatTime,
  itineraryDuration,
  layoversOf,
  stopsOf,
  describeFare,
  type FlightGroup,
  type FlightOffer,
  type Itinerary,
} from '@hamsterapp/feature-flight-results'
import { FONTS, useThemeColors, type ThemeColors } from '@hamsterapp/platform-ui'
import { memo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

const ItinerarySummary = ({ itinerary, label, theme }: { itinerary: Itinerary; label: string; theme: ThemeColors }) => {
  const first = itinerary.segments[0]
  const last = itinerary.segments.at(-1)
  if (!first || !last) return null
  const dayOffset = arrivalDayOffset(itinerary)
  const stops = stopsOf(itinerary)
  return (
    <View style={styles.itinerary}>
      <Text style={[styles.eyebrow, { color: theme.inkSecondary }]}>{label.toUpperCase()}</Text>
      <View style={styles.row}>
        <View>
          <Text style={[styles.time, { color: theme.ink }]}>{formatTime(first.departureAt)}</Text>
          <Text style={[styles.code, { color: theme.inkSecondary }]}>{first.origin}</Text>
        </View>
        <View style={styles.middle}>
          <Text style={[styles.small, { color: theme.inkSecondary }]}>{formatDuration(itineraryDuration(itinerary))}</Text>
          <View style={[styles.line, { backgroundColor: theme.border }]} />
          <Text style={[styles.small, { color: stops === 0 ? theme.brand : theme.inkSecondary, fontFamily: stops === 0 ? FONTS.semibold : FONTS.regular }]}>
            {formatStops(stops)}
          </Text>
        </View>
        <View style={styles.alignEnd}>
          <Text style={[styles.time, { color: theme.ink }]}>
            {formatTime(last.arrivalAt)}
            {dayOffset > 0 ? <Text style={[styles.dayOffset, { color: theme.brand }]}> +{dayOffset}</Text> : null}
          </Text>
          <Text style={[styles.code, { color: theme.inkSecondary }]}>{last.destination}</Text>
        </View>
      </View>
    </View>
  )
}

const ItineraryDetail = ({ itinerary, label, theme }: { itinerary: Itinerary; label: string; theme: ThemeColors }) => {
  const layovers = layoversOf(itinerary)
  return (
    <View style={styles.detailBlock}>
      <Text style={[styles.detailTitle, { color: theme.ink }]}>{label}</Text>
      {itinerary.segments.map((segment, index) => {
        const layover = layovers[index]
        return (
          <View key={`${segment.flightNumber}-${segment.departureAt}`} style={styles.detailBlock}>
            <View style={[styles.segment, { borderColor: theme.border }]}>
              <Text style={[styles.segmentRoute, { color: theme.ink }]}>
                {formatTime(segment.departureAt)} {cityName(segment.origin)} → {formatTime(segment.arrivalAt)} {cityName(segment.destination)}
              </Text>
              <Text style={[styles.small, { color: theme.inkSecondary }]}>
                {segment.marketingCarrierName} {segment.marketingCarrier} {segment.flightNumber}
                {segment.aircraftName ? ` · ${segment.aircraftName}` : ''}
                {segment.durationMinutes !== null ? ` · ${formatDuration(segment.durationMinutes)}` : ''}
              </Text>
            </View>
            {layover ? (
              <View style={styles.layover}>
                <Text style={[styles.small, { color: theme.inkSecondary }]}>
                  Escala de {formatDuration(layover.minutes)} en {cityName(layover.airport)}
                </Text>
                {layover.isLong ? <Text style={[styles.chip, { backgroundColor: theme.brandSoft, color: theme.ink }]}>Escala larga</Text> : null}
                {layover.overnight ? <Text style={[styles.chip, { backgroundColor: theme.brandSoft, color: theme.ink }]}>Conexión nocturna</Text> : null}
                {layover.changesAirport ? (
                  <Text style={[styles.chip, { borderColor: theme.dangerInk, borderWidth: 1, color: theme.dangerInk }]}>Cambias de aeropuerto</Text>
                ) : null}
              </View>
            ) : null}
          </View>
        )
      })}
    </View>
  )
}

const FEATURE_ICON = { yes: '✓', partial: '◐', no: '✕', unknown: '?' } as const

const FareOption = ({ offer, disabled, onChoose, theme }: { offer: FlightOffer; disabled: boolean; onChoose: () => void; theme: ThemeColors }) => {
  const fare = describeFare(offer)
  return (
    <View style={[styles.fare, { borderColor: theme.border }]}>
      <View style={styles.fareHeader}>
        <Text style={[styles.detailTitle, { color: theme.ink }]}>{fare.name}</Text>
        <Text style={[styles.farePrice, { color: theme.ink }]}>{formatOfferPrice(offer)}</Text>
      </View>
      {fare.features.map((feature) => (
        <Text key={feature.label} style={[styles.small, { color: theme.inkSecondary }]}>
          <Text style={{ color: feature.tone === 'yes' ? theme.brand : feature.tone === 'no' ? theme.dangerInk : theme.inkSecondary }}>
            {FEATURE_ICON[feature.tone]}{' '}
          </Text>
          {feature.label}
        </Text>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Elegir tarifa ${fare.name} por ${formatOfferPrice(offer)}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onChoose}
        style={[styles.choose, { backgroundColor: theme.brand, opacity: disabled ? 0.4 : 1 }]}
      >
        <Text style={[styles.toggleLabel, { color: theme.brandOn }]}>{RESULTS_MESSAGES.chooseFare}</Text>
      </Pressable>
    </View>
  )
}

/** Vuelo (HU-020) con sus tarifas (HU-029), detalle (HU-028) y paso al checkout (HU-030). */
export const OfferCard = memo(({ group, expired, onChoose }: { group: FlightGroup; expired: boolean; onChoose: (offer: FlightOffer) => void }) => {
  const theme = useThemeColors()
  const [isOpen, setIsOpen] = useState(false)
  const offer = group.lead
  const cheapest = group.options[0] ?? offer
  const labels = offer.itineraries.length > 1 ? ['Ida', 'Vuelta'] : ['Ida']

  return (
    <View style={[styles.card, { backgroundColor: theme.surface000, borderColor: theme.border, opacity: expired ? 0.6 : 1 }]}>
      <View style={styles.header}>
        <Text style={[styles.airline, { color: theme.ink }]}>
          <Text style={[styles.code, { color: theme.inkSecondary }]}>{offer.ownerAirline} </Text>
          {offer.ownerAirlineName}
        </Text>
        <View style={styles.alignEnd}>
          {group.options.length > 1 ? <Text style={[styles.tiny, { color: theme.inkSecondary }]}>desde</Text> : null}
          <Text style={[styles.price, { color: theme.ink }]}>{formatOfferPrice(cheapest)}</Text>
          <Text style={[styles.tiny, { color: theme.inkSecondary }]}>{RESULTS_MESSAGES.totalLabel(offer.passengerCount)}</Text>
        </View>
      </View>
      {offer.itineraries.map((itinerary, index) => (
        <ItinerarySummary key={index} itinerary={itinerary} label={labels[index] ?? `Tramo ${index + 1}`} theme={theme} />
      ))}
      {expired ? <Text style={[styles.small, { color: theme.dangerInk }]}>{RESULTS_MESSAGES.expiredTitle}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen((open) => !open)}
        style={[styles.toggle, { borderColor: theme.border }]}
      >
        <Text style={[styles.toggleLabel, { color: theme.brand }]}>
          {isOpen ? 'Ocultar' : `Ver ${RESULTS_MESSAGES.fareOptions(group.options.length)} y detalle`}
        </Text>
      </Pressable>
      {isOpen ? (
        <>
          <Text style={[styles.eyebrow, { color: theme.inkSecondary }]}>ELIGE TU TARIFA</Text>
          {group.options.map((option) => (
            <FareOption key={option.id} offer={option} disabled={expired} onChoose={() => onChoose(option)} theme={theme} />
          ))}
          {offer.itineraries.map((itinerary, index) => (
            <ItineraryDetail key={index} itinerary={itinerary} label={labels[index] ?? `Tramo ${index + 1}`} theme={theme} />
          ))}
        </>
      ) : null}
    </View>
  )
})
OfferCard.displayName = 'OfferCard'

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 22, padding: 16, gap: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  airline: { fontFamily: FONTS.semibold, fontSize: 15, flexShrink: 1 },
  price: { fontFamily: FONTS.extrabold, fontSize: 22, fontVariant: ['tabular-nums'] },
  itinerary: { gap: 4 },
  eyebrow: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 1.3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  middle: { flex: 1, alignItems: 'center', gap: 4 },
  line: { height: StyleSheet.hairlineWidth * 2, alignSelf: 'stretch' },
  alignEnd: { alignItems: 'flex-end' },
  time: { fontFamily: FONTS.bold, fontSize: 20, fontVariant: ['tabular-nums'] },
  dayOffset: { fontFamily: FONTS.semibold, fontSize: 12 },
  code: { fontFamily: FONTS.semibold, fontSize: 13, letterSpacing: 1 },
  small: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 18 },
  tiny: { fontFamily: FONTS.regular, fontSize: 11, textAlign: 'right', maxWidth: 140 },
  toggle: { borderWidth: 1, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  toggleLabel: { fontFamily: FONTS.semibold, fontSize: 14 },
  detailBlock: { gap: 8 },
  detailTitle: { fontFamily: FONTS.bold, fontSize: 15 },
  segment: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
  segmentRoute: { fontFamily: FONTS.semibold, fontSize: 14 },
  layover: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingLeft: 8, alignItems: 'center' },
  fare: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
  fareHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  farePrice: { fontFamily: FONTS.extrabold, fontSize: 17, fontVariant: ['tabular-nums'] },
  choose: { marginTop: 6, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  chip: { fontFamily: FONTS.semibold, fontSize: 11, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9999, overflow: 'hidden' },
})
