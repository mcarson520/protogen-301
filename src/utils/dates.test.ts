import { describe, expect, it } from 'vitest'
import { startOfWeek } from './dates'

describe('startOfWeek', () => {
  it('returns the Sunday on or before the date', () => {
    expect(startOfWeek('2026-12-15')).toBe('2026-12-13') // Tuesday
    expect(startOfWeek('2026-12-13')).toBe('2026-12-13') // Sunday
    expect(startOfWeek('2026-12-19')).toBe('2026-12-13') // Saturday
  })
})
