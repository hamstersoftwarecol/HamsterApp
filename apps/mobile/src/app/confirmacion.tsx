import { router, useLocalSearchParams } from 'expo-router'

import { ConfirmationView } from '@/components/Confirmation/ConfirmationView'

// Confirmación de la compra (HU-305). Expo Router exige export default en las rutas.
export default function ConfirmationScreen() {
  const { referencia } = useLocalSearchParams<{ referencia?: string }>()
  return <ConfirmationView reference={referencia ?? ''} onDone={() => router.replace('/')} />
}
