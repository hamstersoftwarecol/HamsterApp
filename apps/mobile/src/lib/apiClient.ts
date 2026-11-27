import { createHamsterApiClient } from '@hamsterapp/core-api-client'

/** Cliente único de la API; EXPO_PUBLIC_API_URL apunta al backend (en el simulador, localhost). */
export const apiClient = createHamsterApiClient(process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000')
