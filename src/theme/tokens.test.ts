import { describe, expect, it } from 'vitest'
import { colors } from './tokens'

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

describe('text color tokens', () => {
  const textPairs: [string, string, string][] = [
    ['body text', colors.text, colors.background],
    ['body text on surface', colors.text, colors.surface],
    ['muted text', colors.textMuted, colors.surface],
    ['blocker label', colors.blocker, colors.surface],
    ['warning label', colors.warning, colors.surface],
    ['heads-up label', colors.headsUp, colors.surface],
    ['teal accent text', colors.teal, colors.surface],
    ['text on sun yellow', colors.text, colors.sunYellow],
  ]

  it.each(textPairs)('%s meets WCAG AA (4.5:1)', (_name, foreground, background) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })
})
