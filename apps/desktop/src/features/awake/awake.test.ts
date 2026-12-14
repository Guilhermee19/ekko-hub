import { describe, expect, it } from 'vitest'
import { awakeLabel } from './awake'

const now = new Date(2026, 10, 27, 14, 0).getTime()

describe('awakeLabel', () => {
  it('says how long the PC stays awake', () => {
    expect(awakeLabel({ on: false, untilMs: null }, now)).toBe('Desligado')
    expect(awakeLabel({ on: true, untilMs: null }, now)).toBe('até você desligar')
    expect(awakeLabel({ on: true, untilMs: now + 25 * 60_000 }, now)).toBe('mais 25 min')
    expect(awakeLabel({ on: true, untilMs: now + 10_000 }, now)).toBe('mais 1 min')
    const later = new Date(2026, 10, 27, 15, 30).getTime()
    expect(awakeLabel({ on: true, untilMs: later }, now)).toBe('até 15:30')
  })
})
