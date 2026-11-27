import AsyncStorage from '@react-native-async-storage/async-storage'
import type { KeyValueStorage } from '@hamsterapp/feature-flight-search'

/** AsyncStorage con la interfaz que espera la búsqueda de vuelos. Objeto estable: no se recrea en cada render. */
export const deviceStorage: KeyValueStorage = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
}
