import { formatMoney } from '@hamsterapp/core-utils'
import {
  NO_FILTERS,
  RESULTS_MESSAGES,
  STOPS_LABELS,
  applyFilters,
  hasActiveFilters,
  toggleValue,
  type AirlineFacet,
  type FlightOffer,
  type ResultFilters,
  type StopsFacet,
} from '@hamsterapp/feature-flight-results'
import { Button, FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

type FiltersModalProps = {
  visible: boolean
  offers: FlightOffer[]
  filters: ResultFilters
  facets: { stops: StopsFacet[]; airlines: AirlineFacet[] }
  currency: string
  onChange: (filters: ResultFilters) => void
  onClose: () => void
}

/** Filtros por escalas (HU-023) y aerolínea (HU-024). */
export const FiltersModal = ({ visible, offers, filters, facets, currency, onChange, onClose }: FiltersModalProps) => {
  const theme = useThemeColors()
  const price = (amountMinor: number | null) => (amountMinor === null ? null : `desde ${formatMoney({ amountMinor, currency })}`)
  const shown = applyFilters(offers, filters).length

  const option = (key: string, label: string, checked: boolean, hint: string | null, onToggle: () => void, disabled = false) => (
    <Pressable
      key={key}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onToggle}
      style={[styles.option, { borderBottomColor: theme.border, opacity: disabled ? 0.4 : 1 }]}
    >
      <View style={[styles.box, { borderColor: checked ? theme.brand : theme.border, backgroundColor: checked ? theme.brand : 'transparent' }]}>
        {checked ? <Text style={[styles.check, { color: theme.brandOn }]}>✓</Text> : null}
      </View>
      <View style={styles.optionText}>
        <Text style={[styles.label, { color: theme.ink }]}>{label}</Text>
        {hint ? <Text style={[styles.hint, { color: theme.inkSecondary }]}>{hint}</Text> : null}
      </View>
    </Pressable>
  )

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.surface100 }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.ink }]}>Filtros</Text>
          {hasActiveFilters(filters) ? (
            <Pressable accessibilityRole="button" onPress={() => onChange(NO_FILTERS)} hitSlop={8}>
              <Text style={[styles.clear, { color: theme.brand }]}>{RESULTS_MESSAGES.clearFilters}</Text>
            </Pressable>
          ) : null}
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.section, { color: theme.inkSecondary }]}>ESCALAS</Text>
          {facets.stops.map((facet) =>
            option(facet.bucket, STOPS_LABELS[facet.bucket], filters.stops.includes(facet.bucket), price(facet.minAmountMinor), () =>
              onChange({ ...filters, stops: toggleValue(filters.stops, facet.bucket) }), facet.count === 0),
          )}
          <Text style={[styles.section, { color: theme.inkSecondary }]}>AEROLÍNEAS</Text>
          {facets.airlines.map((facet) =>
            option(facet.code, facet.name, filters.airlines.includes(facet.code), price(facet.minAmountMinor), () =>
              onChange({ ...filters, airlines: toggleValue(filters.airlines, facet.code) })),
          )}
        </ScrollView>
        <Button label={`Ver ${RESULTS_MESSAGES.resultsCount(shown, shown)}`} onPress={onClose} style={styles.cta} />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  title: { fontFamily: FONTS.extrabold, fontSize: 24 },
  clear: { fontFamily: FONTS.semibold, fontSize: 15 },
  content: { padding: 20, gap: 4 },
  section: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 1.3, marginTop: 12, marginBottom: 4 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  check: { fontFamily: FONTS.bold, fontSize: 13 },
  optionText: { flex: 1, gap: 2 },
  label: { fontFamily: FONTS.semibold, fontSize: 15 },
  hint: { fontFamily: FONTS.regular, fontSize: 13 },
  cta: { margin: 20 },
})
