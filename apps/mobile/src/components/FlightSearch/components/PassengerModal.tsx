import type { CabinClass, Passengers } from '@hamsterapp/core-types'
import { CABIN_LABELS, PASSENGER_LABELS, type PassengerKind, type passengerLimits } from '@hamsterapp/feature-flight-search'
import { Button, FONTS, Stepper, useThemeColors } from '@hamsterapp/platform-ui'
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

type PassengerModalProps = {
  visible: boolean
  passengers: Passengers
  cabin: CabinClass
  limits: ReturnType<typeof passengerLimits>
  onChangePassengers: (kind: PassengerKind, delta: 1 | -1) => void
  onChangeCabin: (cabin: CabinClass) => void
  onClose: () => void
}

const KINDS: PassengerKind[] = ['adults', 'children', 'infants']

/** Pasajeros y cabina (HU-006). */
export const PassengerModal = ({ visible, passengers, cabin, limits, onChangePassengers, onChangeCabin, onClose }: PassengerModalProps) => {
  const theme = useThemeColors()
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: theme.surface100 }} contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: theme.ink }]}>Pasajeros y cabina</Text>
        <View>
          {KINDS.map((kind, index) => (
            <View key={kind} style={index > 0 ? [styles.divider, { borderTopColor: theme.border }] : undefined}>
              <Stepper
                label={PASSENGER_LABELS[kind].title}
                hint={PASSENGER_LABELS[kind].hint}
                value={passengers[kind]}
                canDecrement={limits[kind].canDecrement}
                canIncrement={limits[kind].canIncrement}
                onDecrement={() => onChangePassengers(kind, -1)}
                onIncrement={() => onChangePassengers(kind, 1)}
              />
            </View>
          ))}
        </View>
        <Text style={[styles.section, { color: theme.inkSecondary }]}>CABINA</Text>
        <View accessibilityRole="radiogroup" style={styles.cabins}>
          {(Object.keys(CABIN_LABELS) as CabinClass[]).map((value) => {
            const selected = value === cabin
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => onChangeCabin(value)}
                style={[
                  styles.cabin,
                  { borderColor: selected ? theme.brand : theme.border, backgroundColor: selected ? theme.brandSoft : theme.surface000 },
                ]}
              >
                <Text style={[styles.cabinLabel, { color: theme.ink }]}>{CABIN_LABELS[value]}</Text>
              </Pressable>
            )
          })}
        </View>
        <Button label="Listo" onPress={onClose} />
      </ScrollView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  title: { fontFamily: FONTS.extrabold, fontSize: 24 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth },
  section: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 1.3 },
  cabins: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cabin: { borderWidth: 1, borderRadius: 9999, paddingVertical: 8, paddingHorizontal: 14 },
  cabinLabel: { fontFamily: FONTS.semibold, fontSize: 14 },
})
