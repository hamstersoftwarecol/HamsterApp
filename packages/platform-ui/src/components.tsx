import { radius, spacing } from '@hamsterapp/core-theme'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'
import { FONTS, useThemeColors } from './theme'

type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  label: string
  variant?: 'primary' | 'secondary'
  style?: StyleProp<ViewStyle>
}

export const Button = ({ label, variant = 'primary', style, disabled, ...props }: ButtonProps) => {
  const theme = useThemeColors()
  const isPrimary = variant === 'primary'
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isPrimary ? theme.brand : theme.surface000,
          borderColor: isPrimary ? theme.brand : theme.border,
          opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
        },
        style,
      ]}
      {...props}
    >
      <Text style={[styles.buttonLabel, { color: isPrimary ? theme.brandOn : theme.ink }]}>{label}</Text>
    </Pressable>
  )
}

type SegmentedControlProps<Value extends string> = {
  options: { value: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}

export const SegmentedControl = <Value extends string>({ options, value, onChange }: SegmentedControlProps<Value>) => {
  const theme = useThemeColors()
  return (
    <View accessibilityRole="radiogroup" style={[styles.segmented, { backgroundColor: theme.surface100, borderColor: theme.border }]}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && { backgroundColor: theme.brand }]}
          >
            <Text style={[styles.segmentLabel, { color: selected ? theme.brandOn : theme.inkSecondary }]}>{option.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

type FieldProps = {
  label: string
  value: string | null
  placeholder: string
  onPress: () => void
  error?: string
  accessibilityHint?: string
}

/** Campo que abre un selector (lugar, fecha, pasajeros). Muestra el error debajo, en texto legible. */
export const Field = ({ label, value, placeholder, onPress, error, accessibilityHint }: FieldProps) => {
  const theme = useThemeColors()
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: theme.inkSecondary }]}>{label.toUpperCase()}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ?? placeholder}`}
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        style={({ pressed }) => [
          styles.fieldBox,
          { backgroundColor: theme.surface000, borderColor: error ? theme.dangerInk : theme.border, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Text numberOfLines={1} style={[styles.fieldValue, { color: value ? theme.ink : theme.inkSecondary }, !value && styles.fieldPlaceholder]}>
          {value ?? placeholder}
        </Text>
      </Pressable>
      {error ? <Text style={[styles.error, { color: theme.dangerInk }]}>{error}</Text> : null}
    </View>
  )
}

type StepperProps = {
  label: string
  hint?: string
  value: number
  canDecrement: boolean
  canIncrement: boolean
  onDecrement: () => void
  onIncrement: () => void
}

export const Stepper = ({ label, hint, value, canDecrement, canIncrement, onDecrement, onIncrement }: StepperProps) => {
  const theme = useThemeColors()
  const stepButton = (symbol: string, enabled: boolean, onPress: () => void, a11yLabel: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={onPress}
      hitSlop={8}
      style={[styles.stepButton, { borderColor: theme.border, opacity: enabled ? 1 : 0.35 }]}
    >
      <Text style={[styles.stepSymbol, { color: theme.brand }]}>{symbol}</Text>
    </Pressable>
  )
  return (
    <View style={styles.stepper}>
      <View style={styles.stepperText}>
        <Text style={[styles.stepperLabel, { color: theme.ink }]}>{label}</Text>
        {hint ? <Text style={[styles.stepperHint, { color: theme.inkSecondary }]}>{hint}</Text> : null}
      </View>
      <View style={styles.stepperControls}>
        {stepButton('−', canDecrement, onDecrement, `Quitar ${label.toLowerCase()}`)}
        <Text style={[styles.stepperValue, { color: theme.ink }]} accessibilityLabel={`${value} ${label.toLowerCase()}`}>
          {value}
        </Text>
        {stepButton('+', canIncrement, onIncrement, `Agregar ${label.toLowerCase()}`)}
      </View>
    </View>
  )
}

type CardProps = { children: ReactNode; style?: StyleProp<ViewStyle> }

export const Card = ({ children, style }: CardProps) => {
  const theme = useThemeColors()
  return <View style={[styles.card, { backgroundColor: theme.surface000, borderColor: theme.border }, style]}>{children}</View>
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.md, borderWidth: 1, paddingVertical: 14, paddingHorizontal: spacing[6], alignItems: 'center' },
  buttonLabel: { fontFamily: FONTS.semibold, fontSize: 16 },
  segmented: { flexDirection: 'row', alignSelf: 'flex-start', borderRadius: radius.pill, borderWidth: 1, padding: 4 },
  segment: { borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: spacing[4] },
  segmentLabel: { fontFamily: FONTS.semibold, fontSize: 14 },
  field: { gap: 6, flex: 1 },
  fieldLabel: { fontFamily: FONTS.semibold, fontSize: 11, letterSpacing: 1.3 },
  fieldBox: { borderRadius: radius.sm, borderWidth: 1, paddingVertical: 14, paddingHorizontal: spacing[3] },
  fieldValue: { fontFamily: FONTS.semibold, fontSize: 16 },
  fieldPlaceholder: { fontFamily: FONTS.regular },
  error: { fontFamily: FONTS.medium, fontSize: 13, lineHeight: 18 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing[3] },
  stepperText: { flex: 1, gap: 2 },
  stepperLabel: { fontFamily: FONTS.semibold, fontSize: 16 },
  stepperHint: { fontFamily: FONTS.regular, fontSize: 13 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  stepButton: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepSymbol: { fontFamily: FONTS.semibold, fontSize: 20, lineHeight: 22 },
  stepperValue: { fontFamily: FONTS.semibold, fontSize: 16, minWidth: 20, textAlign: 'center', fontVariant: ['tabular-nums'] },
  card: { borderRadius: radius.lg, borderWidth: 1, padding: spacing[4], gap: spacing[4] },
})
