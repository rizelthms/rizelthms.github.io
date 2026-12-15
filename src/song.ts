/**
 * Song of the month: a record sleeve on the desk. Tap it and the record slides
 * out, the Spotify player unfolds underneath, and the record spins while the
 * song plays.
 *
 * To change the song, edit SONG below: paste the link from Spotify
 * (Share → Copy song link), the title, the artist, the month and a line about
 * why. Nothing loads from Spotify until a visitor taps the sleeve. Lifting the
 * needle on the record player in the corner stops the song and puts it away;
 * while it's lifted, tapping the sleeve asks for the needle first.
 */
import { getLang, onLang, tr } from './i18n'
import { isMuted, onMute } from './sounds'

export const SONG = {
  month: '2026-12',
  link: 'https://open.spotify.com/track/0asgUXDrY7oWmFSllqoTo8',
  title: 'Happy Xmas (War Is Over)',
  artist: 'John Lennon & Yoko Ono',
  note: { en: 'on repeat till the end of December', nl: 'op repeat tot eind december' },
}

const VINYL = `<svg viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="49" fill="#1d1b22"/>
  <g fill="none" stroke="#3a3642" stroke-width=".8"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="24"/></g>
  <path d="M22 28a36 36 0 0 1 22-12" fill="none" stroke="rgb(255 255 255 / .28)" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M78 72a36 36 0 0 1-22 12" fill="none" stroke="rgb(255 255 255 / .14)" stroke-width="2.4" stroke-linecap="round"/>
  <circle class="song__label" cx="50" cy="50" r="16"/>
  <path d="M50 42l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff" opacity=".9"/>
  <circle cx="50" cy="50" r="1.8" fill="#1d1b22"/>
</svg>`

type Controller = {
  addListener(event: 'playback_update', fn: (e: { data: { isPaused: boolean } }) => void): void
  addListener(event: 'ready', fn: () => void): void
  play(): void
  pause(): void
}
type IFrameAPI = {
  createController(el: HTMLElement, options: { uri: string; width: string; height: number }, ready: (c: Controller) => void): void
}

const trackId = () => SONG.link.match(/track\/([A-Za-z0-9]+)/)?.[1] ?? ''

/** Spotify's embed API, fetched the first time someone asks for the song. */
let api: Promise<IFrameAPI> | null = null
function spotify(): Promise<IFrameAPI> {
  api ??= new Promise((resolve, reject) => {
    Object.assign(window, { onSpotifyIframeApiReady: resolve })
    const script = document.createElement('script')
    script.src = 'https://open.spotify.com/embed/iframe-api/v1'
    script.async = true
    script.onerror = reject
    document.head.append(script)
  })
  return api
}

/** askForNeedle: called when someone taps the sleeve with the sound off. */
export function setupSong(askForNeedle: () => void): () => void {
  const song = document.querySelector<HTMLElement>('[data-song]')
  if (!song || !trackId()) return () => {}

  song.innerHTML = `
    <span class="song__disc" aria-hidden="true">${VINYL}</span>
    <span class="song__sleeve" role="button" tabindex="0" aria-expanded="false" aria-controls="song-player">
      <span class="song__kicker" data-song-kicker></span>
      <span class="song__month" data-song-month></span>
      <span class="song__title">${SONG.title}</span>
      <span class="song__artist">${SONG.artist}</span>
    </span>
    <span class="song__note" data-song-note></span>
    <span class="song__cue" aria-hidden="true" data-song-cue></span>
    <span class="song__player" id="song-player"><span class="song__slot" data-song-slot></span></span>`

  const sleeve = song.querySelector<HTMLElement>('.song__sleeve')!
  const label = () => {
    const month = new Intl.DateTimeFormat(getLang() === 'nl' ? 'nl-NL' : 'en-GB', { month: 'long', year: 'numeric' }).format(
      new Date(`${SONG.month}-15`),
    )
    song.querySelector('[data-song-kicker]')!.textContent = tr('my song of the month', 'mijn maandfavoriet')
    song.querySelector('[data-song-month]')!.textContent = month
    song.querySelector('[data-song-note]')!.textContent = SONG.note[getLang()]
    song.querySelector('[data-song-cue]')!.textContent = song.classList.contains('is-open')
      ? tr('tap the sleeve to put it away', 'tik op de hoes om hem op te bergen')
      : tr('tap to play', 'tik om te luisteren')
    sleeve.setAttribute(
      'aria-label',
      tr(`My song of the month, ${month}: ${SONG.title} by ${SONG.artist}. Opens a Spotify player.`, `Mijn maandfavoriet, ${month}: ${SONG.title} van ${SONG.artist}. Opent een Spotify-speler.`),
    )
  }
  label()
  onLang(label)

  let controller: Controller | null = null
  let loading = false

  const load = () => {
    if (loading) return
    loading = true
    const slot = song.querySelector<HTMLElement>('[data-song-slot]')!
    spotify()
      .then((IFrame) =>
        IFrame.createController(slot, { uri: `spotify:track:${trackId()}`, width: '100%', height: 80 }, (c) => {
          controller = c
          c.addListener('playback_update', (e) => song.classList.toggle('is-playing', !e.data.isPaused))
          // a nudge; browsers may still want a press on Spotify's own play button
          c.addListener('ready', () => song.classList.contains('is-open') && c.play())
        }),
      )
      .catch(() => {
        // no API (blocked or offline): the plain player still works, just without the spinning
        slot.outerHTML = `<iframe class="song__frame" title="${SONG.title} ${tr('on Spotify', 'op Spotify')}" src="https://open.spotify.com/embed/track/${trackId()}" height="80" allow="autoplay; clipboard-write; encrypted-media" loading="lazy"></iframe>`
      })
  }

  // Asked to play with the sound off: if the needle drops soon after, play then.
  let waiting = 0

  const toggle = () => {
    const open = !song.classList.contains('is-open')
    if (open && isMuted()) {
      waiting = Date.now()
      return askForNeedle()
    }
    song.classList.toggle('is-open', open)
    sleeve.setAttribute('aria-expanded', String(open))
    if (open) load()
    else stop()
    label()
  }

  const stop = () => {
    song.classList.remove('is-playing')
    if (controller) return controller.pause()
    // the plain player can't be told to pause; reloading it stops the sound
    const frame = song.querySelector<HTMLIFrameElement>('.song__frame')
    if (frame) frame.src = frame.src
  }

  onMute((muted) => {
    const open = song.classList.contains('is-open')
    if (muted && open) toggle()
    if (!muted && !open && Date.now() - waiting < 20_000) toggle()
    waiting = 0
  })

  sleeve.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    toggle()
  })
  return toggle
}
