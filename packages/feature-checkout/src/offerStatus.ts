export type Countdown = { state: 'active' | 'warning' | 'expired'; label: string; secondsLeft: number }

const WARNING_SECONDS = 5 * 60

/** Tiempo restante de la oferta (HU-304): "14:05", con aviso en los últimos 5 minutos. */
export const offerCountdown = (expiresAt: string, now = Date.now()): Countdown => {
  const secondsLeft = Math.max(0, Math.floor((Date.parse(expiresAt) - now) / 1000))
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  return {
    state: secondsLeft === 0 ? 'expired' : secondsLeft <= WARNING_SECONDS ? 'warning' : 'active',
    label: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
    secondsLeft,
  }
}

/** HU-300: diferencia entre el precio que vio el viajero en los resultados y el confirmado por la aerolínea. */
export const priceChange = (seenMinor: number | null, confirmedMinor: number) =>
  seenMinor === null || seenMinor === confirmedMinor
    ? { changed: false as const, differenceMinor: 0 }
    : { changed: true as const, differenceMinor: confirmedMinor - seenMinor }
