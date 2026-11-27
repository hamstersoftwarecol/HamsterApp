import { searchPlaces, type Place } from '@hamsterapp/core-places'
import { FONTS, useThemeColors } from '@hamsterapp/platform-ui'
import { useMemo, useState } from 'react'
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

type PlacePickerModalProps = {
  title: string
  visible: boolean
  onSelect: (place: Place) => void
  onClose: () => void
}

/** Autocompletado de ciudades y aeropuertos (HU-002) en una hoja a pantalla completa. */
export const PlacePickerModal = ({ title, visible, onSelect, onClose }: PlacePickerModalProps) => {
  const theme = useThemeColors()
  const [query, setQuery] = useState('')
  const results = useMemo(() => searchPlaces(query, { limit: 12 }), [query])

  const close = () => {
    setQuery('')
    onClose()
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={[styles.container, { backgroundColor: theme.surface100 }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.ink }]}>{title}</Text>
          <Pressable accessibilityRole="button" onPress={close} hitSlop={12}>
            <Text style={[styles.close, { color: theme.brand }]}>Cerrar</Text>
          </Pressable>
        </View>
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Ciudad, aeropuerto o código"
          placeholderTextColor={theme.inkSecondary}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel={`${title}: buscar ciudad o aeropuerto`}
          style={[styles.input, { backgroundColor: theme.surface000, borderColor: theme.border, color: theme.ink }]}
        />
        <FlatList
          data={results}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(place) => `${place.type}-${place.code}`}
          ListEmptyComponent={
            query.trim().length >= 2 ? (
              <Text style={[styles.empty, { color: theme.inkSecondary }]}>
                No encontramos ese lugar. Prueba con la ciudad o el código del aeropuerto.
              </Text>
            ) : (
              <Text style={[styles.empty, { color: theme.inkSecondary }]}>Escribe al menos 2 letras.</Text>
            )
          }
          renderItem={({ item: place }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setQuery('')
                onSelect(place)
              }}
              style={({ pressed }) => [
                styles.row,
                { borderBottomColor: theme.border, backgroundColor: pressed ? theme.brandSoft : 'transparent' },
                place.type === 'airport' && place.cityGroup ? styles.rowIndented : null,
              ]}
            >
              <View style={styles.rowText}>
                <Text numberOfLines={1} style={[styles.rowTitle, { color: theme.ink }]}>
                  {place.type === 'city' ? `${place.cityName} · Todos los aeropuertos` : place.cityName}
                </Text>
                <Text numberOfLines={1} style={[styles.rowSubtitle, { color: theme.inkSecondary }]}>
                  {place.type === 'city' ? place.countryName : `${place.name}, ${place.countryName}`}
                </Text>
              </View>
              <Text style={[styles.code, { color: theme.inkSecondary }]}>{place.code}</Text>
            </Pressable>
          )}
        />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  title: { fontFamily: FONTS.extrabold, fontSize: 24 },
  close: { fontFamily: FONTS.semibold, fontSize: 16 },
  input: { marginHorizontal: 20, marginBottom: 8, borderWidth: 1, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 14, fontFamily: FONTS.semibold, fontSize: 17 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  rowIndented: { paddingLeft: 36 },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: FONTS.semibold, fontSize: 16 },
  rowSubtitle: { fontFamily: FONTS.regular, fontSize: 13 },
  code: { fontFamily: FONTS.semibold, fontSize: 14, letterSpacing: 1 },
  empty: { fontFamily: FONTS.regular, fontSize: 15, paddingHorizontal: 20, paddingVertical: 16 },
})
