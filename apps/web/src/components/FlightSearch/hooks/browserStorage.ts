import type { KeyValueStorage } from "@hamsterapp/feature-flight-search";

/** localStorage que nunca lanza: en modo privado o con el almacenamiento bloqueado, simplemente no guarda. */
export const browserStorage: KeyValueStorage = {
  getItem: (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Sin almacenamiento disponible: las búsquedas recientes no se guardan.
    }
  },
  removeItem: (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Igual que arriba.
    }
  },
};
