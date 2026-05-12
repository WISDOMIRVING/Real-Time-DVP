import { describe, it, expect } from 'vitest'
import {
  formatTime,
  formatTimePrecise,
  formatPercent,
  formatCompactNumber,
  formatDuration,
  formatUptime,
  clamp,
} from '@/utils/formatters'

describe('formatTime', () => {
  it('formats timestamp to HH:mm:ss', () => {
    const date = new Date(2024, 0, 1, 14, 30, 45)
    expect(formatTime(date.getTime())).toBe('14:30:45')
  })
})

describe('formatTimePrecise', () => {
  it('formats timestamp to HH:mm:ss.SSS', () => {
    const date = new Date(2024, 0, 1, 14, 30, 45, 123)
    expect(formatTimePrecise(date.getTime())).toMatch(/^14:30:45\.\d{3}$/)
  })
})

describe('formatPercent', () => {
  it('formats percentage with default decimals', () => {
    expect(formatPercent(45.567)).toBe('45.6%')
  })

  it('formats percentage with custom decimals', () => {
    expect(formatPercent(45.567, 2)).toBe('45.57%')
  })
})

describe('formatCompactNumber', () => {
  it('formats thousands with K suffix', () => {
    expect(formatCompactNumber(1500)).toBe('1.5K')
  })

  it('formats millions with M suffix', () => {
    expect(formatCompactNumber(2_500_000)).toBe('2.5M')
  })

  it('formats billions with B suffix', () => {
    expect(formatCompactNumber(1_200_000_000)).toBe('1.2B')
  })

  it('returns small numbers as-is', () => {
    expect(formatCompactNumber(999)).toBe('999')
  })
})

describe('formatDuration', () => {
  it('formats milliseconds', () => {
    expect(formatDuration(500)).toBe('500ms')
  })

  it('formats seconds', () => {
    expect(formatDuration(2500)).toBe('2.5s')
  })

  it('formats minutes', () => {
    expect(formatDuration(150_000)).toBe('2.5m')
  })

  it('formats hours', () => {
    expect(formatDuration(7_200_000)).toBe('2.0h')
  })
})

describe('formatUptime', () => {
  it('formats days and hours', () => {
    expect(formatUptime(90000)).toBe('1d 1h')
  })

  it('formats hours and minutes', () => {
    expect(formatUptime(5000)).toBe('1h 23m')
  })

  it('formats just minutes', () => {
    expect(formatUptime(300)).toBe('5m')
  })
})

describe('clamp', () => {
  it('clamps value below min', () => {
    expect(clamp(-5, 0, 100)).toBe(0)
  })

  it('clamps value above max', () => {
    expect(clamp(150, 0, 100)).toBe(100)
  })

  it('returns value within range', () => {
    expect(clamp(50, 0, 100)).toBe(50)
  })
})
