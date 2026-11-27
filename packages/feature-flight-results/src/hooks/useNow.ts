'use client'

import { useEffect, useState } from 'react'

/** Hora actual que se refresca cada minuto, para detectar resultados viejos y ofertas vencidas (HU-031). */
export const useNow = (intervalMs = 60_000) => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}
