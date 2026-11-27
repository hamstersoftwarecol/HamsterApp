import type { ReactNode } from 'react'
import { StyleSheet, Text, View, useColorScheme } from 'react-native'

type PlaceholderScreenProps = {
  title: string
  description: string
  children?: ReactNode
}

const BRAND = '#1E5BFF'

export const PlaceholderScreen = ({ title, description, children }: PlaceholderScreenProps) => {
  const isDark = useColorScheme() === 'dark'
  const ink = isDark ? '#F5F7FB' : '#0B1033'
  const inkSecondary = isDark ? '#A7ACC4' : '#4A5068'

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B1033' : '#F5F7FB' }]}>
      <Text style={[styles.eyebrow, { color: inkSecondary }]}>SPRINT 0</Text>
      <Text style={[styles.title, { color: ink }]}>{title}</Text>
      <Text style={[styles.description, { color: inkSecondary }]}>{description}</Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, gap: 12 },
  eyebrow: { fontSize: 12, fontWeight: '600', letterSpacing: 3 },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5, color: BRAND },
  description: { fontSize: 16, lineHeight: 24 },
})
