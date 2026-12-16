/**
 * Christmas, all through December: the avatar wears a Santa hat, the song
 * sleeve turns red and green, a little snow drifts down the page, and a click
 * on an empty bit of the desk throws a snowball at it. Santa hides behind the
 * song sleeve and peeks out when it's tapped.
 * On 1 January it all goes away by itself, and it comes back next December.
 */
import { splat } from './sounds'
import { currentTool } from './tools'

export const isChristmas = (now = new Date()) => now.getMonth() === 11

const FLAKES = 28

export function setupSeason() {
  if (!isChristmas()) return
  document.documentElement.dataset.season = 'christmas'
  letItSnow()
  hideSanta()
  document.addEventListener('click', (e) => {
    if (e.button !== 0 || !onEmptyDesk(e.target)) return
    throwSnowball(e.clientX, e.clientY)
  })
}

// Santa, drawn on a 60 by 60 square: hat, face, beard, and a mitten to wave with.
const SANTA = `<svg viewBox="0 0 60 60">
  <path d="M14 26C14 13 23 6 33 7c7 1 12 5 15 10l3 6-6 1c-2-4-5-7-9-8 3 3 4 7 4 10Z" fill="#d7263d"/>
  <circle cx="51.5" cy="23.5" r="3.6" fill="#fff6ea"/>
  <ellipse cx="30" cy="35" rx="13" ry="11" fill="#f6c9a8"/>
  <path d="M16 38c0 12 7 20 14 20s14-8 14-20c-3 3-6 4-9 3-2 2-8 2-10 0-3 1-6 0-9-3Z" fill="#fff6ea"/>
  <path d="M30 41c-3-2-7-2-9 1 3 1 6 1 9-1Zm0 0c3-2 7-2 9 1-3 1-6 1-9-1Z" fill="#fff"/>
  <circle cx="30" cy="39" r="2.4" fill="#e88f7a"/>
  <circle cx="24.5" cy="33" r="1.5" fill="#2b1d1a"/><circle cx="35.5" cy="33" r="1.5" fill="#2b1d1a"/>
  <circle cx="25" cy="32.5" r=".5" fill="#fff"/><circle cx="36" cy="32.5" r=".5" fill="#fff"/>
  <path d="M21.5 29.5q3-2 6 0M32.5 29.5q3-2 6 0" stroke="#fff6ea" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <circle cx="20.5" cy="37.5" r="2.6" fill="#ff8f9b" opacity=".55"/><circle cx="39.5" cy="37.5" r="2.6" fill="#ff8f9b" opacity=".55"/>
  <rect x="12" y="23" width="36" height="7" rx="3.5" fill="#fff6ea"/>
  <g class="santa__mitten"><rect x="50" y="36" width="5" height="9" rx="1.5" fill="#fff6ea"/><path d="M48 36a5.5 5.5 0 0 1 9 -4c1 2 0 4 0 4Z" fill="#d7263d"/><circle cx="48.5" cy="32" r="2" fill="#d7263d"/></g>
</svg>`

/** Santa hides behind the song sleeve and peeks out when it's tapped (not dragged). */
function hideSanta() {
  const song = document.querySelector<HTMLElement>('.song')
  const sleeve = song?.querySelector('.song__sleeve')
  if (!song || !sleeve) return
  const santa = document.createElement('span')
  santa.className = 'santa'
  santa.setAttribute('aria-hidden', 'true')
  santa.innerHTML = `${SANTA}<span class="santa__says">ho ho ho!</span>`
  sleeve.before(santa) // so the sleeve covers him
  let down: { x: number; y: number } | null = null
  song.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }))
  song.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return
    santa.classList.remove('is-peeking')
    void santa.offsetWidth // start over if he was already out
    santa.classList.add('is-peeking')
  })
  santa.addEventListener('animationend', (e) => {
    if (e.target === santa) santa.classList.remove('is-peeking')
  })
}

function letItSnow() {
  const snow = document.createElement('div')
  snow.className = 'snow'
  snow.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < FLAKES; i++) {
    const flake = document.createElement('i')
    // spread evenly across the width, with a little jitter so it doesn't look like a grid
    flake.style.left = `${((i + Math.random()) / FLAKES) * 100}%`
    flake.style.setProperty('--size', `${3 + Math.random() * 5}px`)
    flake.style.setProperty('--fall', `${11 + Math.random() * 12}s`)
    flake.style.setProperty('--drift', `${(Math.random() - 0.5) * 12}vw`)
    flake.style.animationDelay = `${-Math.random() * 23}s`
    snow.append(flake)
  }
  document.body.append(snow)
}

/**
 * Snowballs only land on the bare desk: never on the CV (where clicks
 * highlight and select), on anything that can be tapped or dragged, or while
 * a tool from the pencil case is in hand.
 */
const NOT_A_TARGET =
  'a, button, input, textarea, select, label, [role="button"], [tabindex], [data-drag], [data-tap], [data-story], .sheet, .envelope, .intro, .toast, .tray, dialog'

function onEmptyDesk(target: EventTarget | null) {
  if (!(target instanceof Element) || target.closest(NOT_A_TARGET)) return false
  if (document.documentElement.classList.contains('is-sealed') || currentTool() !== 'hand') return false
  return !getSelection()?.toString()
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function throwSnowball(x: number, y: number) {
  if (still()) return land(x, y)

  // thrown from just below the bottom edge, a little to one side of the target
  const fromX = x + (Math.random() - 0.5) * innerWidth * 0.4
  const fromY = innerHeight + 40
  const rise = Math.min(160, (fromY - y) * 0.35) // how high the arc goes above a straight line

  const ball = document.createElement('i')
  ball.className = 'snowball'
  ball.setAttribute('aria-hidden', 'true')
  document.body.append(ball)
  const at = (t: number, s: number) => ({
    translate: `${fromX + (x - fromX) * t}px ${fromY + (y - fromY) * t - rise * 4 * t * (1 - t)}px`,
    scale: s,
    rotate: `${t * 300}deg`,
  })
  ball
    .animate([at(0, 1.5), at(0.25, 1.3), at(0.5, 1.15), at(0.75, 1.05), at(1, 1)], { duration: 460, easing: 'cubic-bezier(.3,.6,.6,1)' })
    .finished.then(() => {
      ball.remove()
      land(x, y)
    })
}

/** The splat: a white smudge that slowly melts away, and a puff of powder flying off it. */
function land(x: number, y: number) {
  splat()
  const mark = document.createElement('i')
  mark.className = 'snow-splat'
  mark.setAttribute('aria-hidden', 'true')
  mark.style.translate = `${x}px ${y}px`
  mark.style.rotate = `${Math.random() * 360}deg`
  document.body.append(mark)
  mark
    .animate([{ scale: 0.3, opacity: 1 }, { scale: 1, opacity: 1, offset: 0.08 }, { scale: 1, opacity: 0.9, offset: 0.6 }, { scale: 0.92, opacity: 0 }], {
      duration: 2600,
      easing: 'ease-out',
    })
    .finished.then(() => mark.remove())

  if (still()) return
  for (let i = 0; i < 9; i++) {
    const bit = document.createElement('i')
    bit.className = 'snow-bit'
    bit.setAttribute('aria-hidden', 'true')
    document.body.append(bit)
    const angle = (i / 9) * Math.PI * 2 + Math.random() * 0.5
    const reach = 26 + Math.random() * 30
    const size = 0.5 + Math.random() * 0.8
    bit
      .animate(
        [
          { translate: `${x}px ${y}px`, scale: size, opacity: 1 },
          { translate: `${x + Math.cos(angle) * reach}px ${y + Math.sin(angle) * reach + 14}px`, scale: size * 0.6, opacity: 0 },
        ],
        { duration: 420 + Math.random() * 200, easing: 'cubic-bezier(.2,.7,.4,1)' },
      )
      .finished.then(() => bit.remove())
  }
}
