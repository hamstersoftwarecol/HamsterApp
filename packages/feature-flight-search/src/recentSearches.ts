import type { FlightSearchQuery } from '@hamsterapp/core-types'
import { toSearchParams } from './searchParams'

export type RecentSearch = {
  query: FlightSearchQuery
  originLabel: string
  destinationLabel: string
  savedAt: string
}

/** Almacenamiento clave-valor: localStorage en web, AsyncStorage en móvil. */
export type KeyValueStorage = {
  getItem: (key: string) => Promise<string | null> | string | null
  setItem: (key: string, value: string) => Promise<void> | void
  removeItem: (key: string) => Promise<void> | void
}

export const RECENT_SEARCHES_KEY = 'hamsterapp.recentFlightSearches.v1'
export const MAX_RECENT_SEARCHES = 5

/** Agrega una búsqueda al inicio, sin duplicados y con un máximo de 5 (HU-009). */
export const addRecentSearch = (list: RecentSearch[], entry: RecentSearch): RecentSearch[] => {
  const key = toSearchParams(entry.query)
  return [entry, ...list.filter((item) => toSearchParams(item.query) !== key)].slice(0, MAX_RECENT_SEARCHES)
}

/** Lee lo guardado sin confiar en su forma: datos corruptos se descartan en lugar de romper la pantalla. */
export const parseRecentSearches = (raw: string | null): RecentSearch[] => {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    return value
      .filter((item): item is RecentSearch =>
        typeof item === 'object' && item !== null &&
        typeof (item as RecentSearch).originLabel === 'string' &&
        typeof (item as RecentSearch).destinationLabel === 'string' &&
        Array.isArray((item as RecentSearch).query?.legs))
      .slice(0, MAX_RECENT_SEARCHES)
  } catch {
    return []
  }
}
