/**
 * Christmas, all through December: the avatar wears a Santa hat, the song
 * sleeve turns red and green, and a little snow drifts down the page.
 * On 1 January it all goes away by itself, and it comes back next December.
 */
export const isChristmas = (now = new Date()) => now.getMonth() === 11

const FLAKES = 28

export function setupSeason() {
  if (!isChristmas()) return
  document.documentElement.dataset.season = 'christmas'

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
