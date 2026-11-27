import { formatMoney } from '@hamsterapp/core-utils'
import { Text } from 'react-native'

import { PlaceholderScreen } from '@/components/PlaceholderScreen'

export default function SearchScreen() {
  const samplePrice = formatMoney({ amountMinor: 45_990_000, currency: 'COP' })

  return (
    <PlaceholderScreen title="Buscar" description="El buscador de vuelos llega en el sprint 1 (HU-001 a HU-011).">
      <Text style={{ color: '#4A5068', fontVariant: ['tabular-nums'] }}>Formato de precio: {samplePrice}</Text>
    </PlaceholderScreen>
  )
}
