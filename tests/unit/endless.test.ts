import { expect, test } from 'vitest'
import { danger, newRun, step, turn } from '../../src/engine'

test('Free crosses each seam while walled modes stop', () => {
  for (const [from, dir, to] of [[0,-12,228], [228,12,0], [24,-1,35], [35,1,24]] as const) {
    for (const level of [0,1,2,3]) {
      const run = newRun(level)
      run.body = [from]
      run.dir = dir
      run.target = to
      expect(danger(run)).toBe(level !== 0)
      step(run)
      if (level) expect(run.reason).toContain('wall')
      else expect(run.body[0]).toBe(to)
    }
  }
})

test('Free still detects self collisions through a seam', () => {
  const run = newRun(0)
  run.body = [0,1,13,12,23,11,10]
  run.dir = -1
  step(run)
  expect(run.reason).toContain('tail')
})

test('two queued turns apply on successive ticks', () => {
  const run = newRun(0)
  run.dir = 1
  run.target = 0
  expect(turn(run,12)).toBe(true)
  expect(turn(run,-1)).toBe(true)
  expect(turn(run,-12)).toBe(false)
  step(run)
  expect(run.body[0]).toBe(126)
  step(run)
  expect(run.body[0]).toBe(125)
})

test.each([0,1,2,3])('mode %i cycles icons and leaves room for the next one', level => {
  const run = newRun(level, () => 0.25)
  run.body = [0]
  for (let n = 1; n < 240; n++) {
    const y = Math.floor(n / 12)
    run.target = y * 12 + (y % 2 ? 11 - n % 12 : n % 12)
    run.dir = run.target - run.body[0]!
    expect(run.icon).toBe(run.deck[(n - 1) % run.deck.length])
    step(run)
    expect(run.eaten).toBe(n)
    expect(run.target).toBeGreaterThanOrEqual(0)
    expect(run.target).toBeLessThan(240)
    expect(run.body).not.toContain(run.target)
  }
})

test.each([5, 23, 60])('three cells at start, then one per pickup with %i icons', count => {
  const run = newRun(0, () => 0.45, count)
  expect(run.body).toHaveLength(3)
  expect(new Set(run.deck).size).toBe(count)
  expect(run.body).not.toContain(run.target)
  run.dir = 1
  run.target = run.body[0]! + 1
  const icon = run.icon
  step(run)
  expect(run.body).toHaveLength(4)
  expect(run.trail).toEqual([icon])
})
