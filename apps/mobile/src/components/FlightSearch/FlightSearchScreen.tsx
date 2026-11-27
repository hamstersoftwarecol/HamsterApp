import {
  MESSAGES,
  formatPassengerSummary,
  formatPlaceLabel,
  toSearchParams,
  useFlightSearchForm,
  useRecentSearches,
  type FormTripType,
} from '@hamsterapp/feature-flight-search'
import { Button, Card, FONTS, Field, SegmentedControl, useThemeColors } from '@hamsterapp/platform-ui'
import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DatePickerModal } from './components/DatePickerModal'
import { PassengerModal } from './components/PassengerModal'
import { PlacePickerModal } from './components/PlacePickerModal'
import { RecentSearchList } from './components/RecentSearchList'
import { formatShortDate } from './hooks/dates'
import { deviceStorage } from './hooks/deviceStorage'
import { useNearestAirport } from './hooks/useNearestAirport'

const TRIP_TYPES: { value: FormTripType; label: string }[] = [
  { value: 'round_trip', label: 'Ida y vuelta' },
  { value: 'one_way', label: 'Solo ida' },
]

type OpenPicker = 'origin' | 'destination' | 'departure' | 'return' | 'passengers' | null

/** Buscador de vuelos en móvil: HU-001, HU-002, HU-004, HU-006, HU-009 y HU-011. */
export const FlightSearchScreen = () => {
  const theme = useThemeColors()
  const insets = useSafeAreaInsets()
  const { state, dispatch, errors, limits, today, submit, loadRecent } = useFlightSearchForm()
  const { recentSearches, saveRecentSearch, clearRecentSearches } = useRecentSearches(deviceStorage)
  const [openPicker, setOpenPicker] = useState<OpenPicker>(null)
  const nearest = useNearestAirport((place) => dispatch({ type: 'setOrigin', place }), state.origin === null)
  const close = () => setOpenPicker(null)

  const handleSubmit = () => {
    const result = submit()
    if (!result.ok) return
    saveRecentSearch(result.recent)
    router.push(`/vuelos?${toSearchParams(result.recent.query)}`)
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.surface100 }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.brand, { color: theme.ink }]}>
        hamster<Text style={{ color: theme.brand }}>app</Text>
      </Text>
      <Text style={[styles.headline, { color: theme.ink }]}>Encuentra tu vuelo y cómpralo aquí mismo.</Text>

      <Card>
        <SegmentedControl
          options={TRIP_TYPES}
          value={state.tripType}
          onChange={(tripType) => dispatch({ type: 'setTripType', tripType })}
        />

        <View style={styles.places}>
          <Field
            label="Desde"
            placeholder="Ciudad o aeropuerto"
            value={state.origin ? formatPlaceLabel(state.origin) : null}
            onPress={() => setOpenPicker('origin')}
            error={errors.origin}
          />
          <View accessibilityLiveRegion="polite" style={styles.locate}>
            {nearest.status.state === 'locating' ? (
              <Text style={[styles.locateText, { color: theme.inkSecondary }]}>{MESSAGES.locating}</Text>
            ) : (
              <Pressable accessibilityRole="button" onPress={nearest.locate} hitSlop={8}>
                <Text style={[styles.locateLink, { color: theme.brand }]}>◎ {MESSAGES.useMyLocation}</Text>
              </Pressable>
            )}
            {nearest.status.state === 'error' ? (
              <Text style={[styles.locateText, { color: theme.inkSecondary }]}>{nearest.status.message}</Text>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Intercambiar origen y destino"
            onPress={() => dispatch({ type: 'swap' })}
            hitSlop={8}
            style={[styles.swap, { backgroundColor: theme.surface000, borderColor: theme.border }]}
          >
            <Text style={[styles.swapIcon, { color: theme.brand }]}>⇅</Text>
          </Pressable>
          <Field
            label="Hacia"
            placeholder="Ciudad o aeropuerto"
            value={state.destination ? formatPlaceLabel(state.destination) : null}
            onPress={() => setOpenPicker('destination')}
            error={errors.destination}
          />
        </View>

        <View style={styles.row}>
          <Field
            label="Salida"
            placeholder="Elegir fecha"
            value={state.departureDate ? formatShortDate(state.departureDate) : null}
            onPress={() => setOpenPicker('departure')}
            error={errors.departureDate}
          />
          {state.tripType === 'round_trip' ? (
            <Field
              label="Regreso"
              placeholder="Elegir fecha"
              value={state.returnDate ? formatShortDate(state.returnDate) : null}
              onPress={() => setOpenPicker('return')}
              error={errors.returnDate}
            />
          ) : null}
        </View>

        <Field
          label="Pasajeros y cabina"
          placeholder=""
          value={formatPassengerSummary(state.passengers, state.cabin)}
          onPress={() => setOpenPicker('passengers')}
          error={errors.passengers}
        />

        <Button label="Buscar vuelos" onPress={handleSubmit} />
      </Card>

      <RecentSearchList searches={recentSearches} onSelect={loadRecent} onClear={clearRecentSearches} />

      <PlacePickerModal
        title="¿Desde dónde sales?"
        visible={openPicker === 'origin'}
        onSelect={(place) => {
          dispatch({ type: 'setOrigin', place })
          close()
        }}
        onClose={close}
      />
      <PlacePickerModal
        title="¿A dónde vas?"
        visible={openPicker === 'destination'}
        onSelect={(place) => {
          dispatch({ type: 'setDestination', place })
          close()
        }}
        onClose={close}
      />
      <DatePickerModal
        title="Fecha de salida"
        visible={openPicker === 'departure'}
        value={state.departureDate}
        minimumDate={today}
        onConfirm={(date) => {
          dispatch({ type: 'setDepartureDate', date })
          close()
        }}
        onClose={close}
      />
      <DatePickerModal
        title="Fecha de regreso"
        visible={openPicker === 'return'}
        value={state.returnDate}
        minimumDate={state.departureDate ?? today}
        onConfirm={(date) => {
          dispatch({ type: 'setReturnDate', date })
          close()
        }}
        onClose={close}
      />
      <PassengerModal
        visible={openPicker === 'passengers'}
        passengers={state.passengers}
        cabin={state.cabin}
        limits={limits}
        onChangePassengers={(kind, delta) => dispatch({ type: 'changePassengers', kind, delta })}
        onChangeCabin={(cabin) => dispatch({ type: 'setCabin', cabin })}
        onClose={close}
      />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 48, gap: 20 },
  brand: { fontFamily: FONTS.extrabold, fontSize: 24, letterSpacing: -0.5 },
  headline: { fontFamily: FONTS.extrabold, fontSize: 30, lineHeight: 34, letterSpacing: -0.5 },
  places: { gap: 4 },
  swap: { alignSelf: 'center', width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  swapIcon: { fontSize: 18 },
  row: { flexDirection: 'row', gap: 8 },
  locate: { gap: 2 },
  locateLink: { fontFamily: FONTS.semibold, fontSize: 14 },
  locateText: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 18 },
})
