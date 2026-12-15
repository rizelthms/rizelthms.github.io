/**
 * A cartoon me, fashion-doll style: big hair, big lashes, glossy lips.
 * The `av-*` classes are hooks for the blink, wink, hair sway and sparkle
 * animations in intro.css.
 *
 * It's a stack of drawings rather than one: the parts that move all the time
 * (the hair, the sparkle, the waving arm) each get a box of their own, which
 * the GPU can move without the browser redrawing the face every frame.
 */
import { isChristmas } from './season'

const SKIN = '#c88a62'
const HAIR = '#2a1712'

/** The four-point sparkle the avatar wears, centred on 0,0 and 12 across. */
export const SPARK = 'M0-6l1.5 4.5L6 0l-4.5 1.5L0 6l-1.5-4.5L-6 0l4.5-1.5Z'

const layer = (body: string, moving?: string) =>
  moving
    ? `<span class="${moving}"><svg viewBox="0 0 100 100">${body}</svg></span>`
    : `<svg viewBox="0 0 100 100">${body}</svg>`

const BACKDROP = layer('<circle cx="50" cy="50" r="50" fill="#ffd3e8"/>')

const HAIR_BACK = layer(
  `<path fill="${HAIR}" d="M22 52C18 28 32 12 50 12s34 16 30 42c2 16 6 30 12 42H8c6-12 12-26 14-44Z"/>
  <path fill="none" stroke="#5c3526" stroke-width="1.4" stroke-linecap="round" d="M24 60c-1 10-4 20-8 28M77 60c1 10 4 20 8 28"/>`,
  'av-hair',
)

const FACE = layer(`
  <path fill="#ff4fa3" d="M16 100c2-16 16-22 34-22s32 6 34 22Z"/>
  <path fill="#b5774f" d="M43 66h14l1 14c-5 3-11 3-16 0Z"/>
  <path fill="${SKIN}" d="M30 44c0-16 9-24 20-24s20 8 20 24c0 14-8 26-20 28-12-2-20-14-20-28Z"/>
  <ellipse cx="36" cy="54" rx="4" ry="2" fill="#ff6fa8" opacity=".4"/>
  <ellipse cx="64" cy="54" rx="4" ry="2" fill="#ff6fa8" opacity=".4"/>
  <g class="av-eyes" transform="translate(50 46) scale(1.3) translate(-50 -46)">
    <ellipse cx="41" cy="43.5" rx="7.5" ry="4.5" fill="#c25fa0" opacity=".45"/>
    <ellipse cx="59" cy="43.5" rx="7.5" ry="4.5" fill="#c25fa0" opacity=".45"/>
    <path fill="#fff" d="M34 47c2-4.5 12-5 14-.5-3 3-11 3.5-14 .5ZM66 47c-2-4.5-12-5-14-.5 3 3 11 3.5 14 .5Z"/>
    <circle cx="41.5" cy="46.3" r="3" fill="#5a3020"/><circle cx="58.5" cy="46.3" r="3" fill="#5a3020"/>
    <circle cx="41.5" cy="46.3" r="1.5" fill="#1a0d08"/><circle cx="58.5" cy="46.3" r="1.5" fill="#1a0d08"/>
    <circle cx="42.6" cy="45.2" r=".9" fill="#fff"/><circle cx="59.6" cy="45.2" r=".9" fill="#fff"/>
    <ellipse class="av-lid av-lid--l" cx="41" cy="46" rx="8" ry="5" fill="${SKIN}"/>
    <ellipse class="av-lid av-lid--r" cx="59" cy="46" rx="8" ry="5" fill="${SKIN}"/>
    <path fill="none" stroke="#1a0d08" stroke-width="1.6" stroke-linecap="round" d="M33 46.8c3-5 13-5.4 15.5-.8M33.5 46.5l-3-2.3M67 46.8c-3-5-13-5.4-15.5-.8M66.5 46.5l3-2.3"/>
  </g>
  <path fill="none" stroke="${HAIR}" stroke-width="1.5" stroke-linecap="round" d="M32 36c4-3.5 11-3.5 14.5-1.2M68 36c-4-3.5-11-3.5-14.5-1.2"/>
  <path fill="none" stroke="#9b5f3f" stroke-width="1" stroke-linecap="round" d="M50 50c-1 4-1.5 5.5.5 6"/>
  <g transform="translate(50 62) scale(1.25) translate(-50 -62)">
  <path fill="#d42f6e" d="M43 61c2.5-2.2 5.5-1.7 7-.7 1.5-1 4.5-1.5 7 .7-3 1-11 1-14 0Z"/>
  <path fill="#e8457f" d="M43 61c3 5.5 11 5.5 14 0-3 1-11 1-14 0Z"/>
  <ellipse cx="52" cy="63.4" rx="2.2" ry=".8" fill="#fff" opacity=".7"/>
  </g>
  <path fill="${HAIR}" d="M29 44c-1-18 11-28 25-26 12 1 19 12 17 24-5-10-13-16-25-15-6 4-12 10-17 17Z"/>
  <path fill="none" stroke="#6b3d2b" stroke-width="1.6" stroke-linecap="round" opacity=".8" d="M52 21c8 1 14 6 16 13"/>
  <circle cx="31" cy="58" r="4" fill="none" stroke="#f2b705" stroke-width="1.4"/>
  <circle cx="69" cy="58" r="4" fill="none" stroke="#f2b705" stroke-width="1.4"/>`)

const SPARKLE = layer(`<path transform="translate(81 23)" fill="#fff" d="${SPARK}"/>`, 'av-spark')

/** A Santa hat for December, tipped to one side, its tip flopping over to the right. */
const HAT = layer(`<g transform="rotate(-9 50 24)">
  <path fill="#d7263d" d="M29 25C31 10 44 2 58 3c10 1 18 6 21 15-5-3-10-4-13-2 2 3 3 6 3 9Z"/>
  <path fill="#a8162b" d="M58 3c10 1 18 6 21 15-5-3-10-4-13-2-2-6-5-10-8-13Z" opacity=".6"/>
  <path fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35" d="M37 18c3-6 8-10 14-11"/>
  <rect x="25" y="21" width="50" height="9" rx="4.5" fill="#fffaf2"/>
  <path fill="none" stroke="#e7dccb" stroke-width="1" stroke-linecap="round" d="M30 27h40"/>
  <circle cx="79.5" cy="19" r="5" fill="#fffaf2"/>
  <circle cx="78" cy="17.5" r="1.6" fill="#fff"/>
</g>`)

/** In December the hat goes on and the sparkle makes way for its pompom. */
const TOP = isChristmas() ? HAT : SPARKLE

export const AVATAR = `<span class="av">${BACKDROP}${HAIR_BACK}${FACE}${TOP}</span>`

/** The same me, waving goodbye from the stamp on the back of the postcard. */
const ARM = layer(
  `<path fill="none" stroke="#ff4fa3" stroke-width="10" stroke-linecap="round" d="M70 102l9-18"/>
    <path fill="none" stroke="${SKIN}" stroke-width="6.5" stroke-linecap="round" d="M79 84l6-20"/>
    <g fill="none" stroke="${SKIN}" stroke-width="3" stroke-linecap="round">
      <path d="M82.5 57l-1.5-7"/><path d="M85.5 55.5v-7.5"/><path d="M88.5 56l1.2-7"/><path d="M91 58.5l2.6-5.5"/><path d="M82 62l-4-3.5"/>
    </g>
    <ellipse cx="87" cy="60" rx="5.6" ry="6" fill="${SKIN}"/>
    <path fill="none" stroke="#9b5f3f" stroke-width=".8" stroke-linecap="round" opacity=".6" d="M84 60.5c1.5 1.2 4.5 1.2 6 0"/>`,
  'av-wave',
)

export const AVATAR_WAVE = `<span class="av">${BACKDROP}${HAIR_BACK}${FACE}${TOP}${ARM}</span>`

/**
 * Every avatar on screen blinks now and then. A looping CSS blink would keep
 * the browser redrawing the face every frame in between, so this starts a
 * short one each time instead.
 */
export function blinkNowAndThen() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  setInterval(() => {
    for (const lid of document.querySelectorAll<SVGElement>('.av-lid')) {
      if (!lid.closest('.is-asleep')) lid.animate([{ scale: '1 0' }, { scale: '1 1', offset: 0.4 }, { scale: '1 0' }], { duration: 370 })
    }
  }, 4600)
}
