/**
 * Christmas, all through December: the avatar wears a Santa hat, the song
 * sleeve turns red and green, a little snow drifts down the page, and a click
 * on an empty bit of the desk throws a snowball at it. A string of fairy lights
 * hangs across the top, and they glow when the lamp is switched off.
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
  hangLights()
  document.addEventListener('click', (e) => {
    if (e.button !== 0 || !onEmptyDesk(e.target)) return
    throwSnowball(e.clientX, e.clientY)
  })
}

const SWAGS = 6
const BULBS_PER_SWAG = 4
const SAG = 22 // how far each swag droops, out of a 40-high box

/** Fairy lights strung in swags across the top of the page. */
function hangLights() {
  const lights = document.createElement('div')
  lights.className = 'fairy-lights'
  lights.setAttribute('aria-hidden', 'true')
  const w = 100 / SWAGS
  const wire = Array.from({ length: SWAGS }, (_, i) => `M${i * w} 4Q${(i + 0.5) * w} ${4 + 2 * SAG} ${(i + 1) * w} 4`).join('')
  let bulbs = ''
  for (let i = 0; i < SWAGS; i++) {
    for (let b = 1; b <= BULBS_PER_SWAG; b++) {
      const t = b / (BULBS_PER_SWAG + 1)
      const y = 4 + 2 * t * (1 - t) * 2 * SAG // on the curve, where the bulb is clipped on
      const slope = (1 - 2 * t) * 2 * SAG * (40 / w) // tilt it to hang along the wire
      bulbs += `<i style="left:${(i + t) * w}%;top:${(y / 40) * 100}%;--tilt:${-Math.atan(slope / 40) * 0.6}rad;--n:${i * BULBS_PER_SWAG + b}"></i>`
    }
  }
  lights.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="${wire}"/></svg>${bulbs}`
  document.body.prepend(lights)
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
