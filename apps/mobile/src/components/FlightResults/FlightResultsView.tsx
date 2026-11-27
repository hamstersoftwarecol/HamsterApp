import { createHamsterApiClient, type FlightSearchBody } from '@hamsterapp/core-api-client'
import { formatMoney } from '@hamsterapp/core-utils'
import {
  NO_FILTERS,
  RESULTS_MESSAGES,
  SORT_LABELS,
  activeFilterCount,
  applyFilters,
  groupFareOptions,
  buildFacets,
  formatDuration,
  hasActiveFilters,
  isExpired,
  isStale,
  sortOffers,
  sortSummaries,
  useFlightSearch,
  useNow,
  type FlightOffer,
  type ResultFilters,
  type SortMode,
} from '@hamsterapp/feature-flight-results'
import { checkoutPath } from '@hamsterapp/feature-checkout'
import { Button, FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { router, type Href } from 'expo-router'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { FiltersModal } from './components/FiltersModal'
import { OfferCard } from './components/OfferCard'

// En el simulador de iOS, localhost es el Mac. En un emulador de Android usa EXPO_PUBLIC_API_URL=http://10.0.2.2:4000.
const apiClient = createHamsterApiClient(process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000')

const Notice = ({ title, children, tone = 'info' }: { title: string; children?: ReactNode; tone?: 'info' | 'warning' }) => {
  const theme = useThemeColors()
  return (
    <View
      accessibilityRole={tone === 'warning' ? 'alert' : 'summary'}
      style={[styles.notice, { backgroundColor: tone === 'warning' ? theme.surface000 : theme.brandSoft, borderColor: tone === 'warning' ? theme.dangerInk : theme.border }]}
    >
      <Text style={[styles.noticeTitle, { color: theme.ink }]}>{title}</Text>
      {children}
    </View>
  )
}

const Loading = () => {
  const theme = useThemeColors()
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setStep((value) => Math.min(value + 1, RESULTS_MESSAGES.loadingSteps.length - 1)), 1200)
    return () => clearInterval(timer)
  }, [])
  return (
    <View accessibilityLiveRegion="polite" style={styles.loading}>
      <ActivityIndicator color={theme.brand} />
      <Text style={[styles.noticeTitle, { color: theme.ink }]}>{RESULTS_MESSAGES.loadingTitle}</Text>
      <Text style={[styles.body, { color: theme.inkSecondary }]}>{RESULTS_MESSAGES.loadingSteps[step]}</Text>
      {[0, 1, 2].map((index) => (
        <View key={index} style={[styles.skeleton, { backgroundColor: theme.surface000, borderColor: theme.border }]} />
      ))}
    </View>
  )
}

const SortTabs = ({ offers, value, onChange }: { offers: FlightOffer[]; value: SortMode; onChange: (mode: SortMode) => void }) => {
  const theme = useThemeColors()
  return (
    <View accessibilityRole="radiogroup" style={[styles.tabs, { borderColor: theme.border, backgroundColor: theme.surface000 }]}>
      {sortSummaries(offers).map(({ mode, top }) => {
        const selected = mode === value
        return (
          <Pressable
            key={mode}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(mode)}
            style={[styles.tab, { backgroundColor: selected ? theme.brandSoft : 'transparent', borderBottomColor: selected ? theme.brand : 'transparent' }]}
          >
            <Text style={[styles.tabLabel, { color: theme.ink }]}>{SORT_LABELS[mode]}</Text>
            {top ? (
              <Text style={[styles.tabHint, { color: theme.inkSecondary }]}>
                {formatMoney({ amountMinor: top.amountMinor, currency: top.currency })}
                {'\n'}
                {formatDuration(top.durationMinutes)}
              </Text>
            ) : null}
          </Pressable>
        )
      })}
    </View>
  )
}

/** Resultados de vuelos en móvil: HU-020 a HU-024, HU-028, HU-031 y HU-032. */
export const FlightResultsView = ({ query, header, searchParams }: { query: FlightSearchBody; header: ReactNode; searchParams: string }) => {
  const theme = useThemeColors()
  const { state, retry } = useFlightSearch(apiClient, query)
  const [sortMode, setSortMode] = useState<SortMode>('best')
  const [filters, setFilters] = useState<ResultFilters>(NO_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const now = useNow()

  const offers = useMemo(() => (state.status === 'success' ? state.data.offers : []), [state])
  const facets = useMemo(() => buildFacets(offers), [offers])
  const filtered = useMemo(() => applyFilters(offers, filters), [offers, filters])
  const visible = useMemo(() => sortOffers(filtered, sortMode), [filtered, sortMode])
  const groups = useMemo(() => groupFareOptions(visible), [visible])
  const totalFlights = useMemo(() => groupFareOptions(offers).length, [offers])

  const actionButton = (label: string) => <Button label={label} onPress={retry} />

  const listHeader = (
    <View style={styles.headerStack}>
      {header}
      {state.status === 'loading' ? <Loading /> : null}
      {state.status === 'error' ? (
        <Notice tone="warning" title={RESULTS_MESSAGES.errorTitle}>
          <Text style={[styles.body, { color: theme.inkSecondary }]}>{state.message}</Text>
          {actionButton(RESULTS_MESSAGES.retry)}
        </Notice>
      ) : null}
      {state.status === 'success' && offers.length === 0 ? (
        <Notice title={RESULTS_MESSAGES.emptyTitle}>
          <Text style={[styles.body, { color: theme.inkSecondary }]}>{RESULTS_MESSAGES.emptyHint}</Text>
        </Notice>
      ) : null}
      {state.status === 'success' && offers.length > 0 ? (
        <>
          {state.data.meta.providerId === 'demo' ? (
            <Notice title="Modo demostración">
              <Text style={[styles.body, { color: theme.inkSecondary }]}>{RESULTS_MESSAGES.demoNotice}</Text>
            </Notice>
          ) : null}
          {isStale(state.data.meta.searchedAt, now) ? (
            <Notice tone="warning" title={RESULTS_MESSAGES.staleTitle}>
              <Text style={[styles.body, { color: theme.inkSecondary }]}>{RESULTS_MESSAGES.staleHint}</Text>
              {actionButton(RESULTS_MESSAGES.refresh)}
            </Notice>
          ) : null}
          <SortTabs offers={filtered} value={sortMode} onChange={setSortMode} />
          <View style={styles.countRow}>
            <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.inkSecondary }]}>
              {RESULTS_MESSAGES.resultsCount(groups.length, totalFlights)}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => setFiltersOpen(true)} style={[styles.filterButton, { borderColor: theme.border, backgroundColor: theme.surface000 }]}>
              <Text style={[styles.filterLabel, { color: theme.ink }]}>
                Filtros{hasActiveFilters(filters) ? ` (${activeFilterCount(filters)})` : ''}
              </Text>
            </Pressable>
          </View>
          {groups.length === 0 ? (
            <Notice title={RESULTS_MESSAGES.emptyFiltersTitle}>
              <Button label={RESULTS_MESSAGES.clearFilters} variant="secondary" onPress={() => setFilters(NO_FILTERS)} />
            </Notice>
          ) : null}
        </>
      ) : null}
    </View>
  )

  return (
    <>
      <FlatList
        data={groups}
        keyExtractor={(group) => group.key}
        renderItem={({ item }) => (
          <OfferCard
            group={item}
            expired={isExpired(item.lead, now)}
            onChoose={(offer) => router.push(checkoutPath(offer.id, offer.totalAmountMinor, searchParams) as Href)}
          />
        )}
        ListHeaderComponent={listHeader}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.list}
        style={{ backgroundColor: theme.surface100 }}
      />
      <FiltersModal
        visible={filtersOpen}
        offers={offers}
        filters={filters}
        facets={facets}
        currency={offers[0]?.currency ?? 'USD'}
        onChange={setFilters}
        onClose={() => setFiltersOpen(false)}
      />
    </>
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 48 },
  headerStack: { gap: 14, marginBottom: 14 },
  separator: { height: 12 },
  notice: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 8 },
  noticeTitle: { fontFamily: FONTS.semibold, fontSize: 15 },
  body: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  loading: { gap: 10 },
  skeleton: { height: 120, borderRadius: 22, borderWidth: 1 },
  tabs: { flexDirection: 'row', borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  tab: { flex: 1, paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 2, gap: 2 },
  tabLabel: { fontFamily: FONTS.semibold, fontSize: 13 },
  tabHint: { fontFamily: FONTS.regular, fontSize: 11, lineHeight: 15 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  filterButton: { borderWidth: 1, borderRadius: 9999, paddingHorizontal: 14, paddingVertical: 6 },
  filterLabel: { fontFamily: FONTS.semibold, fontSize: 14 },
})
