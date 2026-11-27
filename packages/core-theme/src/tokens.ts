// Tokens del sistema de diseño Hamster Software (tokens.json v1). Fuente única para web y móvil.

export type ColorScheme = 'light' | 'dark'

export const colors = {
  light: {
    surface000: '#FFFFFF',
    surface100: '#F5F7FB',
    ink: '#0B1033',
    inkSecondary: '#4A5068',
    border: '#E1E5F0',
    brand: '#1E5BFF',
    brandCyan: '#00C8F0',
    brandOn: '#FFFFFF',
    brandSoft: '#E6EDFF',
    danger: '#FF4D5E',
    dangerInk: '#B3122A',
  },
  dark: {
    surface000: '#141B45',
    surface100: '#0B1033',
    ink: '#F5F7FB',
    inkSecondary: '#A7ACC4',
    border: '#262D5C',
    brand: '#1E5BFF',
    brandCyan: '#00C8F0',
    brandOn: '#FFFFFF',
    brandSoft: '#1B2763',
    danger: '#FF6B79',
    dangerInk: '#FF8A95',
  },
} as const satisfies Record<ColorScheme, Record<string, string>>

export type ColorToken = keyof (typeof colors)['light']

/** Escala de 4 px (space-1 a space-16). */
export const spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48, 16: 64 } as const

export const radius = { sm: 6, md: 12, lg: 22, pill: 9999 } as const

export const fontFamily = {
  sans: 'Montserrat',
  mono: 'JetBrains Mono',
} as const

export const typography = {
  display1: { fontSize: 56, lineHeight: 54, fontWeight: '800', letterSpacing: -1.1 },
  display2: { fontSize: 36, lineHeight: 38, fontWeight: '800', letterSpacing: -0.5 },
  display3: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.24 },
  eyebrow: { fontSize: 13, lineHeight: 16, fontWeight: '600', letterSpacing: 5.2 },
  body: { fontSize: 16, lineHeight: 26, fontWeight: '400', letterSpacing: 0 },
  bodyStrong: { fontSize: 16, lineHeight: 26, fontWeight: '600', letterSpacing: 0 },
  caption: { fontSize: 13, lineHeight: 19, fontWeight: '500', letterSpacing: 0 },
} as const
