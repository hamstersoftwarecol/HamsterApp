'use client'

import { findPlaceByCode } from '@hamsterapp/core-places'
import { useCallback, useMemo, useReducer, useState } from 'react'
import {
  flightSearchReducer,
  formatPlaceLabel,
  initialFlightSearchState,
  passengerLimits,
  toFlightSearchQuery,
  validateFlightSearchForm,
  type FlightSearchFormErrors,
  type FlightSearchFormState,
} from '../flightSearchForm'
import type { RecentSearch } from '../recentSearches'

/** Fecha local del dispositivo en formato YYYY-MM-DD. */
export const localToday = (now = new Date()): string => {
  const offsetMs = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10)
}

export const stateFromRecentSearch = ({ query }: RecentSearch): FlightSearchFormState | null => {
  const [outbound, inbound] = query.legs
  if (!outbound) return null
  return {
    tripType: query.tripType === 'round_trip' ? 'round_trip' : 'one_way',
    origin: findPlaceByCode(outbound.origin) ?? null,
    destination: findPlaceByCode(outbound.destination) ?? null,
    departureDate: outbound.date,
    returnDate: inbound?.date ?? null,
    passengers: query.passengers,
    cabin: query.cabin,
  }
}

type SubmitResult = { ok: true; recent: RecentSearch } | { ok: false; errors: FlightSearchFormErrors }

export const useFlightSearchForm = (initialState: FlightSearchFormState = initialFlightSearchState) => {
  const [state, dispatch] = useReducer(flightSearchReducer, initialState)
  const [submitted, setSubmitted] = useState(false)
  const today = localToday()

  const errors = useMemo(() => (submitted ? validateFlightSearchForm(state, today) : {}), [submitted, state, today])
  const limits = useMemo(() => passengerLimits(state.passengers), [state.passengers])

  const submit = useCallback((): SubmitResult => {
    setSubmitted(true)
    const validation = validateFlightSearchForm(state, today)
    const query = toFlightSearchQuery(state)
    if (Object.keys(validation).length > 0 || !query || !state.origin || !state.destination) {
      return { ok: false, errors: validation }
    }
    return {
      ok: true,
      recent: {
        query,
        originLabel: formatPlaceLabel(state.origin),
        destinationLabel: formatPlaceLabel(state.destination),
        savedAt: new Date().toISOString(),
      },
    }
  }, [state, today])

  const loadRecent = useCallback((recent: RecentSearch) => {
    const next = stateFromRecentSearch(recent)
    if (next) dispatch({ type: 'load', state: next })
  }, [])

  return { state, dispatch, errors, limits, today, submit, loadRecent }
}
