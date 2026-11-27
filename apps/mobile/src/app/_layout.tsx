import Ionicons from '@expo/vector-icons/Ionicons'
import { DarkTheme, DefaultTheme, ThemeProvider, Tabs } from 'expo-router'
import type { ComponentProps } from 'react'
import { useColorScheme } from 'react-native'

type IconName = ComponentProps<typeof Ionicons>['name']

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Buscar', icon: 'search' },
  { name: 'explorar', title: 'Explorar', icon: 'compass-outline' },
  { name: 'trips', title: 'Trips', icon: 'airplane-outline' },
  { name: 'alertas', title: 'Alertas', icon: 'notifications-outline' },
  { name: 'perfil', title: 'Perfil', icon: 'person-circle-outline' },
]

// Navegación por pestañas de HU-280. Expo Router exige export default en las rutas.
export default function RootLayout() {
  const colorScheme = useColorScheme()

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Tabs screenOptions={{ tabBarActiveTintColor: '#1E5BFF', headerShown: false }}>
        {TABS.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} size={size} color={typeof color === 'string' ? color : undefined} />,
            }}
          />
        ))}
      </Tabs>
    </ThemeProvider>
  )
}
