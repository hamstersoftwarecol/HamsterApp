import { formatPassengerSummary, type RecentSearch } from '@hamsterapp/feature-flight-search'
import { FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { formatShortDate } from '../hooks/dates'

type RecentSearchListProps = {
  searches: RecentSearch[]
  onSelect: (search: RecentSearch) => void
  onClear: () => void
}

/** Búsquedas recientes (HU-009). */
export const RecentSearchList = ({ searches, onSelect, onClear }: RecentSearchListProps) => {
  const theme = useThemeColors()
  if (searches.length === 0) return null
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.ink }]}>
          Búsquedas recientes
        </Text>
        <Pressable accessibilityRole="button" onPress={onClear} hitSlop={8}>
          <Text style={[styles.clear, { color: theme.brand }]}>Borrar</Text>
        </Pressable>
      </View>
      {searches.map((search) => {
        const [outbound, inbound] = search.query.legs
        return (
          <Pressable
            key={search.savedAt}
            accessibilityRole="button"
            onPress={() => onSelect(search)}
            style={({ pressed }) => [
              styles.item,
              { backgroundColor: theme.surface000, borderColor: pressed ? theme.brand : theme.border },
            ]}
          >
            <Text numberOfLines={1} style={[styles.route, { color: theme.ink }]}>
              {search.originLabel} → {search.destinationLabel}
            </Text>
            <Text style={[styles.meta, { color: theme.inkSecondary }]}>
              {outbound ? formatShortDate(outbound.date) : ''}
              {inbound ? ` – ${formatShortDate(inbound.date)}` : ' · Solo ida'} ·{' '}
              {formatPassengerSummary(search.query.passengers, search.query.cabin)}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontFamily: FONTS.bold, fontSize: 18 },
  clear: { fontFamily: FONTS.semibold, fontSize: 14 },
  item: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 4 },
  route: { fontFamily: FONTS.semibold, fontSize: 16 },
  meta: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 18 },
})
