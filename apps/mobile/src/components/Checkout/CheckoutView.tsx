import { createHamsterApiClient, type OfferDetail } from '@hamsterapp/core-api-client'
import { formatMoney } from '@hamsterapp/core-utils'
import {
  CHECKOUT_MESSAGES,
  PASSENGER_TYPE_LABELS,
  isInternationalTrip,
  lastTravelDate,
  priceChange,
  useCheckoutForm,
  useOfferCountdown,
  useOfferDetail,
  type PassengerDraft,
  type PassengerErrors,
} from '@hamsterapp/feature-checkout'
import { cityName, describeFare, formatTime } from '@hamsterapp/feature-flight-results'
import { localToday } from '@hamsterapp/feature-flight-search'
import { Button, Card, FONTS, Field, SegmentedControl, useThemeColors, type ThemeColors } from '@hamsterapp/platform-ui'
import { useMemo, useState, type ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { DatePickerModal } from '@/components/FlightSearch/components/DatePickerModal'
import { formatShortDate } from '@/components/FlightSearch/hooks/dates'

const apiClient = createHamsterApiClient(process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000')
const money = (amountMinor: number, currency: string) => formatMoney({ amountMinor, currency })

type CheckoutViewProps = {
  offerId: string
  seenTotalMinor: number | null
  passengerCounts: { adults: number; children: number; infants: number } | null
  onBack: () => void
}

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

/** Checkout en móvil: HU-300 a HU-304. */
export const CheckoutView = ({ offerId, seenTotalMinor, passengerCounts, onBack }: CheckoutViewProps) => {
  const theme = useThemeColors()
  const insets = useSafeAreaInsets()
  const { state, retry } = useOfferDetail(apiClient, offerId)

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: theme.surface100 }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]} keyboardShouldPersistTaps="handled">
        <Text style={[styles.back, { color: theme.brand }]} onPress={onBack} accessibilityRole="link">
          ‹ Volver a los resultados
        </Text>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.ink }]}>
          Finaliza tu compra
        </Text>
        {state.status === 'loading' ? (
          <Notice title="Confirmando el precio con la aerolínea…">
            <Text style={[styles.body, { color: theme.inkSecondary }]}>Tarda unos segundos.</Text>
          </Notice>
        ) : null}
        {state.status === 'gone' ? (
          <Notice tone="warning" title="Esta tarifa ya no está disponible">
            <Text style={[styles.body, { color: theme.inkSecondary }]}>{state.message}</Text>
            <Button label="Volver a los resultados" onPress={onBack} />
          </Notice>
        ) : null}
        {state.status === 'error' ? (
          <Notice tone="warning" title="No pudimos confirmar el precio">
            <Text style={[styles.body, { color: theme.inkSecondary }]}>{state.message}</Text>
            <Button label="Intentar de nuevo" onPress={retry} />
          </Notice>
        ) : null}
        {state.status === 'success' ? (
          <CheckoutForm detail={state.data} seenTotalMinor={seenTotalMinor} passengerCounts={passengerCounts} onBack={onBack} />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const CheckoutForm = ({ detail, seenTotalMinor, passengerCounts, onBack }: { detail: OfferDetail } & Omit<CheckoutViewProps, 'offerId'>) => {
  const theme = useThemeColors()
  const { offer, pricing } = detail
  const today = localToday()
  const context = useMemo(() => ({ today, lastTravelDate: lastTravelDate(offer), international: isInternationalTrip(offer) }), [today, offer])
  const form = useCheckoutForm(passengerCounts ?? { adults: offer.passengerCount, children: 0, infants: 0 }, context)
  const countdown = useOfferCountdown(offer.expiresAt)
  const change = priceChange(seenTotalMinor, offer.totalAmountMinor)
  const [priceAccepted, setPriceAccepted] = useState(!change.changed)
  const [readyForPayment, setReadyForPayment] = useState(false)
  const [datePickerFor, setDatePickerFor] = useState<string | null>(null)
  const fare = describeFare(offer)
  const expired = countdown?.state === 'expired'
  const locked = !priceAccepted || expired
  const pickingPassenger = form.passengers.find((passenger) => passenger.id === datePickerFor)

  return (
    <View style={styles.stack}>
      {countdown ? (
        <View accessibilityRole="timer" style={[styles.timer, { backgroundColor: theme.surface000, borderColor: countdown.state === 'active' ? theme.border : theme.dangerInk }]}>
          <Text style={[styles.body, { color: theme.ink }]}>{expired ? 'Esta oferta venció' : 'La aerolínea mantiene este precio por'}</Text>
          <Text style={[styles.timerValue, { color: countdown.state === 'active' ? theme.ink : theme.dangerInk }]}>{countdown.label}</Text>
        </View>
      ) : null}
      {offer.providerId === 'demo' ? (
        <Notice title="Modo demostración">
          <Text style={[styles.body, { color: theme.inkSecondary }]}>Esta tarifa es de demostración: no es un precio real y no se puede comprar.</Text>
        </Notice>
      ) : null}
      {expired ? (
        <Notice tone="warning" title="Se acabó el tiempo para esta tarifa">
          <Text style={[styles.body, { color: theme.inkSecondary }]}>Busca de nuevo para ver precios actualizados.</Text>
          <Button label="Volver a los resultados" onPress={onBack} />
        </Notice>
      ) : null}
      {change.changed && !priceAccepted ? (
        <Notice tone="warning" title={change.differenceMinor > 0 ? 'El precio subió' : 'El precio bajó'}>
          <Text style={[styles.body, { color: theme.inkSecondary }]}>
            La aerolínea confirmó {money(offer.totalAmountMinor, offer.currency)} (antes {money(seenTotalMinor ?? 0, offer.currency)}).
          </Text>
          <Button label="Continuar con el nuevo precio" onPress={() => setPriceAccepted(true)} />
          <Button label="Ver otras opciones" variant="secondary" onPress={onBack} />
        </Notice>
      ) : null}

      <Card>
        <Text style={[styles.eyebrow, { color: theme.inkSecondary }]}>TU VUELO</Text>
        {offer.itineraries.map((itinerary, index) => {
          const first = itinerary.segments[0]
          const last = itinerary.segments.at(-1)
          if (!first || !last) return null
          return (
            <Text key={index} style={[styles.body, { color: theme.ink }]}>
              <Text style={{ fontFamily: FONTS.semibold }}>{index === 0 ? 'Ida: ' : 'Vuelta: '}</Text>
              {cityName(first.origin)} {formatTime(first.departureAt)} → {cityName(last.destination)} {formatTime(last.arrivalAt)} · {formatShortDate(first.departureAt.slice(0, 10))}
            </Text>
          )
        })}
        <Text style={[styles.body, { color: theme.inkSecondary }]}>
          {offer.ownerAirlineName} · Tarifa {fare.name}
        </Text>
        {fare.features.map((feature) => (
          <Text key={feature.label} style={[styles.small, { color: theme.inkSecondary }]}>
            · {feature.label}
          </Text>
        ))}
      </Card>

      <Text accessibilityRole="header" style={[styles.subtitle, { color: theme.ink }]}>
        ¿Quiénes viajan?
      </Text>
      {form.passengers.map((passenger, index) => (
        <PassengerCard
          key={passenger.id}
          index={index}
          passenger={passenger}
          errors={form.errors.passengers[passenger.id] ?? {}}
          international={context.international}
          disabled={locked}
          theme={theme}
          onChange={(changes) => form.updatePassenger(passenger.id, changes)}
          onPickDate={() => setDatePickerFor(passenger.id)}
        />
      ))}

      <Card>
        <Text style={[styles.cardTitle, { color: theme.ink }]}>Contacto</Text>
        <Text style={[styles.small, { color: theme.inkSecondary }]}>No necesitas crear una cuenta: te enviamos la confirmación a este correo.</Text>
        <LabeledInput label="Correo" value={form.contact.email} error={form.errors.contact.email} editable={!locked} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" theme={theme} onChange={(email) => form.updateContact({ email })} />
        <LabeledInput label="Celular" value={form.contact.phone} error={form.errors.contact.phone} editable={!locked} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" theme={theme} onChange={(phone) => form.updateContact({ phone })} />
      </Card>

      <Card>
        <View style={styles.row}>
          <Text style={[styles.body, { color: theme.ink }]}>
            Tiquetes ({offer.passengerCount === 1 ? '1 pasajero' : `${offer.passengerCount} pasajeros`}), impuestos y tasas
          </Text>
          <Text style={[styles.amount, { color: theme.ink }]}>{money(pricing.offerTotalMinor, pricing.currency)}</Text>
        </View>
        {pricing.serviceFeeMinor > 0 ? (
          <View style={styles.row}>
            <Text style={[styles.body, { color: theme.ink }]}>Cargo de servicio HamsterApp</Text>
            <Text style={[styles.amount, { color: theme.ink }]}>{money(pricing.serviceFeeMinor, pricing.currency)}</Text>
          </View>
        ) : null}
        <View style={[styles.row, styles.totalRow, { borderTopColor: theme.border }]}>
          <Text style={[styles.total, { color: theme.ink }]}>Total</Text>
          <Text style={[styles.total, { color: theme.ink }]}>{money(pricing.totalMinor, pricing.currency)}</Text>
        </View>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: form.acceptedTerms, disabled: locked }} disabled={locked} onPress={() => form.setAcceptedTerms(!form.acceptedTerms)} style={styles.terms}>
          <Switch value={form.acceptedTerms} onValueChange={form.setAcceptedTerms} disabled={locked} trackColor={{ true: theme.brand, false: theme.border }} />
          <Text style={[styles.small, styles.termsText, { color: theme.ink }]}>
            Acepto las condiciones de la tarifa, los términos de HamsterApp como agencia de viajes y el tratamiento de mis datos según la Ley 1581 de 2012.
          </Text>
        </Pressable>
        {form.errors.terms ? <Text style={[styles.small, { color: theme.dangerInk }]}>{form.errors.terms}</Text> : null}
        <Button label="Continuar al pago" disabled={locked} onPress={() => setReadyForPayment(form.submit())} />
        {readyForPayment ? (
          <Notice title="Tus datos están listos">
            <Text style={[styles.body, { color: theme.inkSecondary }]}>El pago con tarjeta, PSE y Nequi llega en el próximo sprint. Todavía no se cobra ni se reserva nada.</Text>
          </Notice>
        ) : null}
        <Text style={[styles.small, { color: theme.inkSecondary }]}>HamsterApp vende el tiquete como agencia de viajes; la aerolínea opera el vuelo.</Text>
      </Card>

      <DatePickerModal
        title="Fecha de nacimiento"
        visible={Boolean(pickingPassenger)}
        value={pickingPassenger?.bornOn || null}
        maximumDate={today}
        initialDate={pickingPassenger?.type === 'adult' ? `${Number(today.slice(0, 4)) - 30}-01-01` : `${Number(today.slice(0, 4)) - (pickingPassenger?.type === 'child' ? 6 : 1)}-01-01`}
        display="spinner"
        onConfirm={(bornOn) => {
          if (pickingPassenger) form.updatePassenger(pickingPassenger.id, { bornOn })
          setDatePickerFor(null)
        }}
        onClose={() => setDatePickerFor(null)}
      />
    </View>
  )
}

type PassengerCardProps = {
  index: number
  passenger: PassengerDraft
  errors: PassengerErrors
  international: boolean
  disabled: boolean
  theme: ThemeColors
  onChange: (changes: Partial<PassengerDraft>) => void
  onPickDate: () => void
}

const GENDERS: { value: 'f' | 'm'; label: string }[] = [
  { value: 'f', label: 'Femenino' },
  { value: 'm', label: 'Masculino' },
]

/** Datos de un pasajero (HU-301). */
const PassengerCard = ({ index, passenger, errors, international, disabled, theme, onChange, onPickDate }: PassengerCardProps) => (
  <Card>
    <Text style={[styles.cardTitle, { color: theme.ink }]}>
      Pasajero {index + 1} · {PASSENGER_TYPE_LABELS[passenger.type]}
    </Text>
    <Text style={[styles.small, { color: theme.inkSecondary }]}>{CHECKOUT_MESSAGES.nameWarning}</Text>
    <LabeledInput label="Nombres" value={passenger.givenName} error={errors.givenName} editable={!disabled} autoComplete={index === 0 ? 'given-name' : 'off'} textContentType="givenName" theme={theme} onChange={(givenName) => onChange({ givenName })} />
    <LabeledInput label="Apellidos" value={passenger.familyName} error={errors.familyName} editable={!disabled} autoComplete={index === 0 ? 'family-name' : 'off'} textContentType="familyName" theme={theme} onChange={(familyName) => onChange({ familyName })} />
    <Field label="Fecha de nacimiento" placeholder="Elegir fecha" value={passenger.bornOn ? formatShortDate(passenger.bornOn) + ` de ${passenger.bornOn.slice(0, 4)}` : null} onPress={disabled ? () => undefined : onPickDate} error={errors.bornOn} />
    <Text style={[styles.label, { color: theme.inkSecondary }]}>GÉNERO EN EL DOCUMENTO</Text>
    <SegmentedControl options={GENDERS} value={passenger.gender || ('' as 'f')} onChange={(gender) => !disabled && onChange({ gender })} />
    {errors.gender ? <Text style={[styles.small, { color: theme.dangerInk }]}>{errors.gender}</Text> : null}
    {international ? (
      <LabeledInput label="Número de pasaporte" value={passenger.documentNumber} error={errors.documentNumber} editable={!disabled} autoCapitalize="characters" theme={theme} onChange={(documentNumber) => onChange({ documentNumber: documentNumber.toUpperCase() })} />
    ) : null}
  </Card>
)

type LabeledInputProps = {
  label: string
  value: string
  error?: string
  editable: boolean
  theme: ThemeColors
  onChange: (value: string) => void
} & Pick<React.ComponentProps<typeof TextInput>, 'keyboardType' | 'autoComplete' | 'textContentType' | 'autoCapitalize'>

const LabeledInput = ({ label, value, error, editable, theme, onChange, ...inputProps }: LabeledInputProps) => (
  <View style={styles.field}>
    <Text style={[styles.label, { color: theme.inkSecondary }]}>{label.toUpperCase()}</Text>
    <TextInput
      accessibilityLabel={label}
      value={value}
      editable={editable}
      onChangeText={onChange}
      autoCorrect={false}
      placeholderTextColor={theme.inkSecondary}
      style={[styles.input, { backgroundColor: theme.surface000, borderColor: error ? theme.dangerInk : theme.border, color: theme.ink }]}
      {...inputProps}
    />
    {error ? <Text style={[styles.small, { color: theme.dangerInk }]}>{error}</Text> : null}
  </View>
)

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 64, gap: 14 },
  stack: { gap: 14 },
  back: { fontFamily: FONTS.semibold, fontSize: 15 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28 },
  subtitle: { fontFamily: FONTS.extrabold, fontSize: 20 },
  cardTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  eyebrow: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 1.3 },
  label: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 1.3 },
  body: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, flexShrink: 1 },
  small: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 18 },
  notice: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 8 },
  noticeTitle: { fontFamily: FONTS.semibold, fontSize: 15 },
  timer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderRadius: 12, padding: 14 },
  timerValue: { fontFamily: FONTS.bold, fontSize: 18, fontVariant: ['tabular-nums'] },
  field: { gap: 6 },
  input: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 12, fontFamily: FONTS.regular, fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  amount: { fontFamily: FONTS.semibold, fontSize: 14, fontVariant: ['tabular-nums'] },
  totalRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 },
  total: { fontFamily: FONTS.extrabold, fontSize: 17, fontVariant: ['tabular-nums'] },
  terms: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  termsText: { flex: 1 },
})
