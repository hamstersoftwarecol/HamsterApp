import { colors, type ColorToken } from '@hamsterapp/core-theme'
import { useColorScheme } from 'react-native'

export type ThemeColors = Record<ColorToken, string>

/** Colores del sistema de diseño según el modo claro u oscuro del dispositivo. */
export const useThemeColors = (): ThemeColors => (useColorScheme() === 'dark' ? colors.dark : colors.light)

/** Familias registradas con useFonts en la app (ver apps/mobile/src/app/_layout.tsx). */
export const FONTS = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
  extrabold: 'Montserrat_800ExtraBold',
} as const
