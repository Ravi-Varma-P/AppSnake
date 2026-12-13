import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-700.css'
import './style.css'
import { directions, keyDirection, swipeDirection, type Direction } from './ui/input'

const home = document.querySelector<HTMLElement>('#home')!
const check = document.querySelector<HTMLElement>('#check')!
const surface = document.querySelector<HTMLElement>('#surface')!
const pad = document.querySelector<HTMLElement>('.pad')!
const start = document.querySelector<HTMLButtonElement>('#start')!
const output = document.querySelector('output')!
const progress = document.querySelector('#progress')!
const pressed = new Set<Direction>()
const desktop = matchMedia('(pointer: fine)').matches && navigator.maxTouchPoints === 0
let pointer: { id: number, x: number, y: number } | undefined

function report(direction: Direction) {
  pressed.add(direction)
  output.textContent = direction
  progress.textContent = pressed.size === directions.length
    ? 'All four directions work!'
    : pressed.size + ' of 4 directions checked'
  for (const button of pad.querySelectorAll('button')) {
    button.classList.toggle('lit', button.ariaLabel === direction)
  }
}

for (const direction of directions) {
  pad.querySelector('button[aria-label="' + direction + '"]')!
    .addEventListener('click', () => report(direction))
}
document.querySelector('#about')!.addEventListener('click', () => document.querySelector('dialog')!.showModal())
start.addEventListener('click', () => {
  pressed.clear()
  output.textContent = 'Waiting for input'
  progress.textContent = '0 of 4 directions checked'
  pad.querySelector('.lit')?.classList.remove('lit')
  pad.hidden = desktop
  document.querySelector('#hint')!.textContent = desktop
    ? 'Use arrow keys or WASD'
    : 'Swipe on the grid or tap the arrows.'
  home.hidden = true
  check.hidden = false
  document.querySelector<HTMLElement>('#check-title')!.focus()
})

function back() {
  pointer = undefined
  check.hidden = true
  home.hidden = false
  start.focus()
}
document.querySelector('#back')!.addEventListener('click', back)
window.addEventListener('keydown', event => {
  if (check.hidden || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.key === 'Escape') return back()
  const direction = keyDirection(event.key)
  if (direction) {
    event.preventDefault()
    if (!event.repeat) report(direction)
  }
})

surface.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return
  surface.setPointerCapture(event.pointerId)
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY }
})
surface.addEventListener('pointerup', event => {
  if (pointer?.id !== event.pointerId) return
  const direction = swipeDirection(event.clientX - pointer.x, event.clientY - pointer.y)
  pointer = undefined
  if (direction) report(direction)
})
surface.addEventListener('lostpointercapture', event => {
  if (pointer?.id === event.pointerId) pointer = undefined
})
