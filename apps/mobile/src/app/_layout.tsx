import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/montserrat'
import { useThemeColors } from '@hamsterapp/platform-ui'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { useColorScheme } from 'react-native'

void SplashScreen.preventAutoHideAsync()

// Stack raíz: las pestañas van en (tabs) y los resultados se apilan encima. Expo Router exige export default.
export default function RootLayout() {
  const colorScheme = useColorScheme()
  const theme = useThemeColors()
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  })
  const ready = fontsLoaded || Boolean(fontError)

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync()
  }, [ready])

  if (!ready) return null

  const navigationTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme

  return (
    <ThemeProvider value={{ ...navigationTheme, colors: { ...navigationTheme.colors, background: theme.surface100 } }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="vuelos" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="confirmacion" options={{ gestureEnabled: false }} />
      </Stack>
    </ThemeProvider>
  )
}
