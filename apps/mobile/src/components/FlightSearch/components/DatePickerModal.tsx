import DateTimePicker from '@react-native-community/datetimepicker'
import { Button, FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { useState } from 'react'
import { Modal, Platform, StyleSheet, Text, View, useColorScheme } from 'react-native'
import { fromIsoDate, toIsoDate } from '../hooks/dates'

type DatePickerModalProps = {
  title: string
  visible: boolean
  value: string | null
  minimumDate?: string
  maximumDate?: string
  /** Fecha con la que abre si no hay valor (p. ej. hace 30 años para una fecha de nacimiento). */
  initialDate?: string
  /** 'spinner' para fechas lejanas, como la de nacimiento; 'inline' (calendario) para fechas de viaje. */
  display?: 'inline' | 'spinner'
  onConfirm: (date: string) => void
  onClose: () => void
}

/** iOS: calendario en una hoja con botón "Listo". Android: diálogo nativo del sistema. */
export const DatePickerModal = ({ title, visible, value, minimumDate, maximumDate, initialDate, display = 'inline', onConfirm, onClose }: DatePickerModalProps) => {
  const theme = useThemeColors()
  const scheme = useColorScheme()
  const fallback = initialDate ?? minimumDate ?? maximumDate ?? new Date().toISOString().slice(0, 10)
  const initial = value && (!minimumDate || value >= minimumDate) && (!maximumDate || value <= maximumDate) ? value : fallback
  const [draft, setDraft] = useState(initial)

  if (!visible) return null

  if (Platform.OS === 'android') {
    return (
      <DateTimePicker
        mode="date"
        value={fromIsoDate(initial)}
        minimumDate={minimumDate ? fromIsoDate(minimumDate) : undefined}
        maximumDate={maximumDate ? fromIsoDate(maximumDate) : undefined}
        onValueChange={(_, date) => onConfirm(toIsoDate(date))}
        onDismiss={onClose}
      />
    )
  }

  return (
    <Modal visible animationType="slide" presentationStyle="formSheet" onRequestClose={onClose} onShow={() => setDraft(initial)}>
      <View style={[styles.container, { backgroundColor: theme.surface100 }]}>
        <Text style={[styles.title, { color: theme.ink }]}>{title}</Text>
        <DateTimePicker
          mode="date"
          display={display}
          locale="es-CO"
          themeVariant={scheme === 'dark' ? 'dark' : 'light'}
          accentColor={theme.brand}
          value={fromIsoDate(draft)}
          minimumDate={minimumDate ? fromIsoDate(minimumDate) : undefined}
          maximumDate={maximumDate ? fromIsoDate(maximumDate) : undefined}
          onValueChange={(_, date) => setDraft(toIsoDate(date))}
        />
        <View style={styles.actions}>
          <Button label="Cancelar" variant="secondary" onPress={onClose} style={styles.action} />
          <Button label="Listo" onPress={() => onConfirm(draft)} style={styles.action} />
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  title: { fontFamily: FONTS.extrabold, fontSize: 24 },
  actions: { flexDirection: 'row', gap: 12 },
  action: { flex: 1 },
})
