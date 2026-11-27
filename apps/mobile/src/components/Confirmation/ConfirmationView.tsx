import type { Order } from '@hamsterapp/core-api-client'
import { formatMoney } from '@hamsterapp/core-utils'
import { describeOrderStatus, isOrderPending, useOrderStatus } from '@hamsterapp/feature-checkout'
import { cityName, formatTime } from '@hamsterapp/feature-flight-results'
import { Button, Card, FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import * as WebBrowser from 'expo-web-browser'
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { apiClient } from '@/lib/apiClient'

type ConfirmationViewProps = { reference: string; onDone: () => void }

/** Confirmación (HU-305): sigue el estado de la orden hasta que el pago y la emisión terminan. */
export const ConfirmationView = ({ reference, onDone }: ConfirmationViewProps) => {
  const theme = useThemeColors()
  const insets = useSafeAreaInsets()
  const state = useOrderStatus(apiClient, reference)

  return (
    <ScrollView style={{ backgroundColor: theme.surface100 }} contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      {state.status === 'loading' ? (
        <Card>
          <ActivityIndicator color={theme.brand} />
          <Text style={[styles.body, { color: theme.ink }]}>Consultando tu pago…</Text>
        </Card>
      ) : state.status === 'error' ? (
        <Card>
          <Text style={[styles.title, { color: theme.ink }]}>{state.notFound ? 'No encontramos esa compra' : 'No pudimos consultar tu compra'}</Text>
          <Text style={[styles.body, { color: theme.inkSecondary }]}>{state.message}</Text>
          <Button label="Volver al inicio" onPress={onDone} />
        </Card>
      ) : (
        <OrderSummary order={state.order} onDone={onDone} />
      )}
    </ScrollView>
  )
}

const OrderSummary = ({ order, onDone }: { order: Order; onDone: () => void }) => {
  const theme = useThemeColors()
  const copy = describeOrderStatus(order)
  const pending = isOrderPending(order.status)
  const borderColor = copy.tone === 'success' ? theme.brand : copy.tone === 'error' ? theme.dangerInk : theme.border

  return (
    <View style={styles.stack}>
      <View accessibilityLiveRegion="polite" style={[styles.status, { borderColor, backgroundColor: copy.tone === 'success' ? theme.brandSoft : theme.surface000 }]}>
        <View style={styles.titleRow}>
          {pending ? <ActivityIndicator color={theme.brand} /> : null}
          <Text style={[styles.title, { color: theme.ink }]}>{copy.title}</Text>
        </View>
        <Text style={[styles.body, { color: theme.inkSecondary }]}>{copy.body}</Text>
        {order.bookingReference ? (
          <View style={[styles.codeBox, { backgroundColor: theme.surface000, borderColor: theme.border }]}>
            <Text style={[styles.eyebrow, { color: theme.inkSecondary }]}>CÓDIGO DE RESERVA</Text>
            <Text selectable style={[styles.code, { color: theme.ink }]}>
              {order.bookingReference}
            </Text>
          </View>
        ) : null}
        {order.isDemo ? <Text style={[styles.small, { color: theme.inkSecondary }]}>Compra de demostración: no se cobró dinero y el código no sirve para volar.</Text> : null}
      </View>

      <Card>
        <Text style={[styles.eyebrow, { color: theme.inkSecondary }]}>ORDEN {order.reference}</Text>
        {order.offer.itineraries.map((itinerary, index) => {
          const first = itinerary.segments[0]
          const last = itinerary.segments.at(-1)
          if (!first || !last) return null
          return (
            <Text key={index} style={[styles.body, { color: theme.ink }]}>
              {index === 0 ? 'Ida' : 'Vuelta'}: {cityName(first.origin)} {formatTime(first.departureAt)} → {cityName(last.destination)} {formatTime(last.arrivalAt)}
            </Text>
          )
        })}
        {order.passengers.map((passenger, index) => (
          <Text key={index} style={[styles.small, { color: theme.inkSecondary }]}>
            {passenger.fullName}
          </Text>
        ))}
        <View style={[styles.totalRow, { borderTopColor: theme.border }]}>
          <Text style={[styles.total, { color: theme.ink }]}>Total</Text>
          <Text style={[styles.total, { color: theme.ink }]}>{formatMoney({ amountMinor: order.pricing.totalMinor, currency: order.pricing.currency })}</Text>
        </View>
      </Card>

      {order.status === 'awaiting_payment' && order.checkoutUrl ? (
        <Button label="Volver a la página de pago" variant="secondary" onPress={() => void WebBrowser.openBrowserAsync(order.checkoutUrl!)} />
      ) : null}
      {!pending ? <Button label={copy.tone === 'success' ? 'Buscar otro vuelo' : 'Buscar de nuevo'} onPress={onDone} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 14 },
  stack: { gap: 14 },
  status: { borderWidth: 1, borderRadius: 16, padding: 18, gap: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: FONTS.extrabold, fontSize: 22, flexShrink: 1 },
  eyebrow: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 1.3 },
  body: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 18 },
  codeBox: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10, alignSelf: 'flex-start' },
  code: { fontFamily: 'Menlo', fontSize: 28, fontWeight: '700', letterSpacing: 4 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, marginTop: 4 },
  total: { fontFamily: FONTS.extrabold, fontSize: 17, fontVariant: ['tabular-nums'] },
})
