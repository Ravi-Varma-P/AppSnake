import { describe, expect, it } from 'vitest'
import { recordKey, rules } from '../../src/config/rules'
import { keyDirection, swipeDirection } from '../../src/ui/input'

describe('design V4', () => {
  it('keeps the grid and timings fixed', () => {
    expect(rules.columns * rules.rows).toBe(240)
    expect([rules.turnCapacity, rules.resumeSeconds, rules.impactMs]).toEqual([2, 3, 450])
    expect([rules.denseAt, rules.denseAllowance, rules.sparseAllowance]).toEqual([25, 2, 3])
  })
  it('distinguishes mode, rules and count', () => {
    expect(recordKey('custom', 12)).toBe('appsnake:best:4:custom:12')
    expect(recordKey('demo', 12)).not.toBe(recordKey('custom', 12))
    expect(recordKey('demo', 5)).not.toBe(recordKey('demo', 60))
  })
  it.each([4, 61, 5.5, NaN])('rejects %s icons', count => {
    expect(() => recordKey('demo', count)).toThrow(RangeError)
  })
})
describe('controls', () => {
  it('accepts arrows and WASD only', () => {
    expect(['ArrowUp','A','s','D','Enter'].map(keyDirection)).toEqual(['Up','Left','Down','Right',undefined])
  })
  it('ignores taps, short movements and exact diagonals', () => {
    expect(swipeDirection(0,0)).toBeUndefined()
    expect(swipeDirection(11,-9)).toBeUndefined()
    expect(swipeDirection(-20,20)).toBeUndefined()
  })
  it('uses the dominant axis starting at 12 pixels', () => {
    expect(swipeDirection(12,11)).toBe('Right')
    expect(swipeDirection(12,-13)).toBe('Up')
    expect(swipeDirection(-21,10)).toBe('Left')
    expect(swipeDirection(-7,31)).toBe('Down')
  })
})
