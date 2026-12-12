// Design V4. Save records by source, icon count and rules version.
export const rules = {
  version: 4,
  columns: 12, rows: 20,
  minIcons: 5, maxIcons: 60,
  initialSpeed: 4, maxSpeed: 8, pickupsPerSpeedIncrease: 5,
  denseAt: 25, denseAllowance: 2, sparseAllowance: 3,
  turnCapacity: 2, resumeSeconds: 3, impactMs: 450,
  spriteSize: 128, imageLongEdge: 1600,
  scores: { icon: 10, link: 5, everyFive: 25, everyTen: 50, clearPerIcon: 25 },
} as const

export function recordKey(source: 'demo' | 'custom', count: number): string {
  if (!Number.isInteger(count) || count < rules.minIcons || count > rules.maxIcons) {
    throw new RangeError('Expected a board with 5 to 60 icons')
  }
  return ['appsnake', 'best', rules.version, source, count].join(':')
}
