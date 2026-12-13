export const directions = ['Up', 'Left', 'Right', 'Down'] as const
export type Direction = typeof directions[number]
const keys = new Map<string, Direction>([
  ['w','Up'], ['a','Left'], ['d','Right'], ['s','Down'],
  ...directions.map((d): [string, Direction] => ['arrow' + d.toLowerCase(), d]),
])
export function keyDirection(key: string) {
  return keys.get(key.toLowerCase())
}
export function swipeDirection(dx: number, dy: number): Direction | undefined {
  const x = Math.abs(dx)
  const y = Math.abs(dy)
  if (Math.max(x, y) < 12 || x === y) return
  if (x > y) return dx > 0 ? 'Right' : 'Left'
  return dy > 0 ? 'Down' : 'Up'
}
