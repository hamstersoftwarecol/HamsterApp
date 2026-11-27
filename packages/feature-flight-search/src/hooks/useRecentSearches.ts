'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  RECENT_SEARCHES_KEY,
  addRecentSearch,
  parseRecentSearches,
  type KeyValueStorage,
  type RecentSearch,
} from '../recentSearches'

export const useRecentSearches = (storage: KeyValueStorage) => {
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([])

  useEffect(() => {
    let cancelled = false
    Promise.resolve(storage.getItem(RECENT_SEARCHES_KEY))
      .then((raw) => {
        if (!cancelled) setRecentSearches(parseRecentSearches(raw))
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [storage])

  const persist = useCallback(
    (next: RecentSearch[]) => {
      setRecentSearches(next)
      Promise.resolve(storage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next))).catch(() => undefined)
    },
    [storage],
  )

  const saveRecentSearch = useCallback(
    (entry: RecentSearch) => persist(addRecentSearch(recentSearches, entry)),
    [persist, recentSearches],
  )

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([])
    Promise.resolve(storage.removeItem(RECENT_SEARCHES_KEY)).catch(() => undefined)
  }, [storage])

  return { recentSearches, saveRecentSearch, clearRecentSearches }
}
