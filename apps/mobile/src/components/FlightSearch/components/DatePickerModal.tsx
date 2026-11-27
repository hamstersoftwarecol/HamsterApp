import DateTimePicker from '@react-native-community/datetimepicker'
import { Button, FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { useState } from 'react'
import { Modal, Platform, StyleSheet, Text, View, useColorScheme } from 'react-native'
import { fromIsoDate, toIsoDate } from '../hooks/dates'

type DatePickerModalProps = {
  title: string
  visible: boolean
  value: string | null
  minimumDate: string
  onConfirm: (date: string) => void
  onClose: () => void
}

/** iOS: calendario en una hoja con botón "Listo". Android: diálogo nativo del sistema. */
export const DatePickerModal = ({ title, visible, value, minimumDate, onConfirm, onClose }: DatePickerModalProps) => {
  const theme = useThemeColors()
  const scheme = useColorScheme()
  const initial = value && value >= minimumDate ? value : minimumDate
  const [draft, setDraft] = useState(initial)

  if (!visible) return null

  if (Platform.OS === 'android') {
    return (
      <DateTimePicker
        mode="date"
        value={fromIsoDate(initial)}
        minimumDate={fromIsoDate(minimumDate)}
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
          display="inline"
          locale="es-CO"
          themeVariant={scheme === 'dark' ? 'dark' : 'light'}
          accentColor={theme.brand}
          value={fromIsoDate(draft)}
          minimumDate={fromIsoDate(minimumDate)}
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
