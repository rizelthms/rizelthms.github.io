/**
 * Real recorded clicks for the things on the desk, from Josh Comeau's
 * button-sounds. Each press plays a random take, so no two clicks sound the
 * same. The pen, stamp and sponge make their sounds live (see foley.ts).
 * Lift the needle on the record player in the corner to hush it all,
 * the song of the month included.
 */
import { load, press, release, setPath } from 'button-sounds'
import { onLang, tr } from './i18n'
import { penScratch, splatSound, spongeSwish, squeak, stampSound, type Rub } from './foley'

// Only the files below are copied into public/sounds.
const SOUNDS = {
  lamp: 'led-blacklight',
  tag: 'carson-microflip',
  tool: 'hi75-soft',
  chip: 'uhk-soft',
  card: 'camera-latch',
  envelope: 'lock-open',
  on: 'tonal-on',
  off: 'tonal-off',
} as const
type Sound = (typeof SOUNDS)[keyof typeof SOUNDS]

const KEY = 'annotated:muted'
const VOLUME = 0.35

setPath(`${import.meta.env.BASE_URL}sounds`)

let muted = (() => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
})()

const pitch = () => 0.95 + Math.random() * 0.1

const deck = document.querySelector<HTMLButtonElement>('[data-action="sound"]')
const notes = deck?.querySelector<HTMLElement>('.deck__notes')

/** A note floats up off the record whenever the page makes a sound. */
function ring() {
  if (!notes || notes.childElementCount > 6) return
  const note = document.createElement('span')
  note.className = 'deck__note'
  note.textContent = Math.random() < 0.5 ? '♪' : '♫'
  note.style.setProperty('--drift', `${Math.round(Math.random() * 24 - 12)}px`)
  note.style.setProperty('--tilt', `${Math.round(Math.random() * 40 - 20)}deg`)
  note.addEventListener('animationend', () => note.remove())
  notes.append(note)
}

/** One press sound now, its release when the pointer comes back up anywhere. */
function click(name: Sound) {
  if (muted) return
  ring()
  press(name, { volume: VOLUME, playbackRate: pitch() })
  addEventListener('pointerup', () => release(name, { volume: VOLUME, playbackRate: pitch() }), { once: true })
}

function wire(selector: string, name: Sound) {
  const els = document.querySelectorAll<HTMLElement>(selector)
  if (!els.length) return
  els.forEach((el) =>
    el.addEventListener('pointerdown', (e) => {
      if (e.button === 0) click(name)
    }),
  )
}

/** A rubber stamp landing on the CV. */
export function thump() {
  if (muted) return
  ring()
  stampSound()
}

/** A snowball landing (December only). */
export function splat() {
  if (muted) return
  ring()
  splatSound()
}

/* Sounds that last as long as a stroke. Lifting the needle cuts them off. */
const silent: Rub = { move() {}, stop() {} }
const live = new Set<Rub>()
function held(make: () => Rub): Rub {
  if (muted) return silent
  const r = make()
  live.add(r)
  return { move: r.move, stop: () => (r.stop(), live.delete(r)) }
}
/** The pen scratching across the paper, for one stroke. */
export const scratch = () => held(penScratch)
/** The sponge scrubbing, for one wipe. */
export const swish = () => held(spongeSwish)
/** The clean sheet squeaks. */
export function squeaky() {
  if (!muted) squeak()
}

/** Whether the needle is lifted. */
export const isMuted = () => muted

const muteListeners: ((muted: boolean) => void)[] = []
/** Hears the needle lift (true) and drop (false). */
export function onMute(fn: (muted: boolean) => void) {
  muteListeners.push(fn)
}

/** Fetch the clicks once the page has settled or someone reaches for it, never during first paint. */
function warmUp() {
  let done = false
  const warm = () => {
    if (done) return
    done = true
    if (!muted) Object.values(SOUNDS).forEach(load)
  }
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'touchstart'] as const) addEventListener(type, warm, { once: true, capture: true, passive: true })
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(warm, { timeout: 4000 }) : setTimeout(warm, 2500))
  if (document.readyState === 'complete') idle()
  else addEventListener('load', idle, { once: true })
}

export function setupSounds() {
  warmUp()
  wire('[data-action="lights"]', SOUNDS.lamp)
  wire('[data-action="lang"]', SOUNDS.tag)
  wire('.tray__tools button, .tray__zip', SOUNDS.tool)
  wire('[data-skill], .tool', SOUNDS.chip)
  wire('[data-postcard]', SOUNDS.card)
  wire('.envelope, .intro__skip', SOUNDS.envelope)

  // The record player: lift the needle to hush the page, drop it to play.
  if (!deck) return
  const sync = () => {
    deck.setAttribute('aria-pressed', String(!muted))
    deck.setAttribute(
      'aria-label',
      muted ? tr('Turn the button sounds on', 'Zet de knopgeluiden aan') : tr('Turn the button sounds off', 'Zet de knopgeluiden uit'),
    )
    // The hint offers what a click will do.
    deck.dataset.label = muted ? tr('drop the needle', 'zet de naald erop') : tr('lift the needle', 'til de naald op')
  }
  deck.addEventListener('click', () => {
    if (!muted) press(SOUNDS.off, { volume: VOLUME })
    muted = !muted
    try {
      localStorage.setItem(KEY, muted ? '1' : '0')
    } catch {
      /* still toggled for this visit */
    }
    if (muted) {
      live.forEach((r) => r.stop())
      live.clear()
    } else {
      Object.values(SOUNDS).forEach(load)
      press(SOUNDS.on, { volume: VOLUME })
      ring()
    }
    sync()
    muteListeners.forEach((fn) => fn(muted))
  })
  onLang(sync)
  sync()
}
