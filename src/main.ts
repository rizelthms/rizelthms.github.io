import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/lilex/400.css'
import '@fontsource/lilex/600.css'
import '@fontsource/caveat/500.css'
import './styles/tokens.css'
import './styles/sheet.css'
import './styles/note.css'
import './styles/demos.css'
import './styles/desk.css'
import './styles/tray.css'
import './styles/tools.css'
import './styles/wipe.css'
import './styles/intro.css'
import './styles/cursor.css'
import './styles/reward.css'
import './styles/season.css'
import './styles/print.css'

import { highlight, setupHighlighter } from './highlighter'
import { createNote } from './note'
import { createProgress } from './progress'
import { stories, type SkillId } from './stories'
import { getTheme, onTheme, setTheme } from './theme'
import { greetDevelopers } from './console'
import { makeDraggable, placeProps, setupPostcard } from './desk'
import { setupTray } from './tray'
import { MAX_STAMPS, setupStamp } from './stamp'
import { setupWiper } from './wipe'
import { setupPen } from './pen'
import { playIntro } from './intro'
import { onTool } from './tools'
import { setupShortcuts } from './shortcuts'
import { setupClock } from './clock'
import { setupGreeting } from './greet'
import { setupCursor } from './cursor'
import { AVATAR, blinkNowAndThen } from './avatar'
import { setupSeason } from './season'
import { getLang, onLang, setLang, tr, translate } from './i18n'
import { setupKarak } from './karak'
import { setupSounds, thump } from './sounds'
import { sleepOffscreen } from './offscreen'
import { setupToast } from './toast'
import { celebrate } from './reward'
import { setupSong } from './song'

// Every story has a line on the CV to anchor it; the intro's is my avatar.
const marks = [...document.querySelectorAll<HTMLElement>('[data-story]')]
const markFor = (id: string) => marks.find((m) => m.dataset.story === id)!
const order = marks.map((m) => m.dataset.story!)

const toast = setupToast()

/* ---------- progress ---------- */

const tallyFound = document.querySelector<HTMLElement>('[data-tally-found]')!
const tallyTotal = document.querySelector<HTMLElement>('[data-tally-total]')!
const tallyInk = document.querySelector<HTMLElement>('.tally__ink')!

const progress = createProgress(order, (found, total) => {
  tallyFound.textContent = String(found)
  tallyTotal.textContent = String(total)
  tallyInk.style.setProperty('--p', String(found / total))
})

/* ---------- highlighter + notes ---------- */

function openStory(id: string) {
  const mark = markFor(id)
  const fresh = progress.add(id)
  void highlight(mark)
  if (!matchMedia('(min-width: 1180px)').matches || !inView(mark)) {
    const wide = matchMedia('(min-width: 1180px)').matches
    // On phones the note is a bottom sheet, so keep the line near the top, above it.
    mark.scrollIntoView({ block: wide ? 'center' : 'start', behavior: 'smooth' })
  }
  note.open(id, mark)
  if (fresh && progress.size === order.length) {
    celebrate()
    toast(
      tr(
        'You read every story.\nThank you, I appreciate it.\nSay hi: rizel.a@icloud.com',
        'Je hebt elk verhaal gelezen.\nDankjewel, ik waardeer het echt.\nZeg hoi: rizel.a@icloud.com',
      ),
      { doodle: 'star', ms: 8000 },
    )
  }
}

const inView = (el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  return r.top > 60 && r.bottom < innerHeight - 40
}

const note = createNote({ order, isFound: progress.has, openStory })
setupHighlighter(marks.filter((m) => m.classList.contains('mark')), progress.has, (id) => openStory(id))

/* ---------- skills: where did I use this? ---------- */

const uses = new Map<SkillId, string[]>()
for (const [id, story] of Object.entries(stories)) {
  for (const skill of story.skills) uses.set(skill, [...(uses.get(skill) ?? []), id])
}

const skillButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-skill]')]
skillButtons.forEach((btn) => {
  const ids = uses.get(btn.dataset.skill as SkillId) ?? []
  btn.setAttribute('aria-pressed', 'false')
  if (ids.length) btn.dataset.uses = String(ids.length)

  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true'
    skillButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'))
    marks.forEach((m) => m.classList.remove('is-related'))
    if (!on) return
    btn.setAttribute('aria-pressed', 'true')
    if (!ids.length) return toast(
        tr(
          `No story about ${btn.textContent} on this page yet. Ask me about it.`,
          `Nog geen verhaal over ${btn.textContent} op deze pagina. Vraag me ernaar.`,
        ),
        { doodle: 'highlighter' },
      )
    ids.forEach((id) => markFor(id).classList.add('is-related'))
    markFor(ids[0]).scrollIntoView({ block: 'center', behavior: 'smooth' })
    toast(
      tr(
        `${btn.textContent}: ${ids.length} ${ids.length === 1 ? 'story' : 'stories'} lit up on the CV.`,
        `${btn.textContent}: ${ids.length} ${ids.length === 1 ? 'verhaal licht' : 'verhalen lichten'} op in het cv.`,
      ),
    )
  })
})

/* ---------- desk tools ---------- */

// A pull-cord light: tug it and the dark mode spreads out from the bulb.
const lamp = document.querySelector<HTMLButtonElement>('[data-action="lights"]')!
const lampCord = lamp.querySelector<HTMLElement>('.lamp__cord')!
const syncLamp = () => {
  const dark = getTheme().mode === 'pixels'
  lamp.classList.toggle('is-off', dark)
  lamp.setAttribute(
    'aria-label',
    dark ? tr('Turn the lights back on', 'Doe het licht weer aan') : tr('Turn the lights off (dark mode)', 'Doe het licht uit (donkere modus)'),
  )
  lamp.querySelector('.lamp__label')!.textContent = dark ? tr('lights on', 'licht aan') : tr('lights off', 'licht uit')
}
lamp.addEventListener('click', () => {
  lampCord.getAnimations().forEach((a) => a.cancel())
  lampCord.animate(
    [{ translate: '0 0' }, { translate: '0 10px' }, { translate: '0 -3px' }, { translate: '0 0' }],
    { duration: 520, easing: 'ease-out' },
  )
  const bulb = lamp.querySelector('.lamp__bulb')!.getBoundingClientRect()
  const dark = getTheme().mode === 'pixels'
  setTheme(
    { mode: dark ? 'paper' : 'pixels', tokens: {} },
    { from: { x: bulb.left + bulb.width / 2, y: bulb.top + bulb.height / 2 } },
  )
})
onTheme(() => {
  pen.redraw()
  syncLamp()
  note.redraw()
})
syncLamp()

greetDevelopers(order.length)

/* ---------- the desk ---------- */

const taps: Record<string, () => void> = {
  refill: setupKarak((text) => toast(text, { doodle: 'karak' })),
  song: setupSong(() => {
    toast(
      tr(
        'The sound is off. Drop the needle on the record player in the corner and the song will play.',
        'Het geluid staat uit. Zet de naald op de platenspeler in de hoek, dan speelt het nummer.',
      ),
      { ms: 5000 },
    )
    const deck = document.querySelector<HTMLElement>('.deck')
    deck?.classList.remove('is-calling')
    void deck?.offsetWidth // restart the wiggle if it's already going
    deck?.classList.add('is-calling')
  }),
}

const fine = matchMedia('(pointer: fine)').matches
const props = [...document.querySelectorAll<HTMLElement>('.prop[data-prop-for], .prop[data-prop-at]')]
document.querySelectorAll<HTMLElement>('[data-drag]').forEach((el) => {
  const storyId = el.dataset.propFor
  const tap = el.dataset.tap && taps[el.dataset.tap]
  if (!fine && !storyId && !el.dataset.toast && !tap) return // let touch visitors scroll past the hero scraps
  makeDraggable(el, {
    onTap: storyId
      ? () => openStory(storyId)
      : tap || (el.dataset.toast ? () => toast(el.dataset.toast!) : undefined),
  })
})
placeProps(props, (id) => marks.find((m) => m.dataset.story === id))

/* ---------- the pencil case ---------- */

const stamps = setupStamp({
  onStamp: thump,
  onCount: (n) => tray.setStampCount(n),
  onFull: () =>
    toast(
      tr(
        `That’s ${MAX_STAMPS} stamps! New ones push out the oldest. The sponge in the pencil case wipes them all off.`,
        `Dat zijn er ${MAX_STAMPS}! Nieuwe stempels duwen de oudste eruit. De spons in het etui poetst ze allemaal weg.`,
      ),
      { doodle: 'stamp', ms: 5000 },
    ),
})
const pen = setupPen()
const tray = setupTray({ onWipe: setupWiper({ stamps, pen, say: toast }) })
tray.setStampCount(stamps.count)

/* ---------- the avatar on the CV: a short introduction ---------- */

const cvAvatar = markFor('roots')
cvAvatar.querySelector('[data-avatar]')!.innerHTML = AVATAR
cvAvatar.addEventListener('click', () => openStory('roots'))

setupCursor()
setupSeason()
sleepOffscreen()
blinkNowAndThen()
playIntro()
setupSounds()

/* ---------- first-use hints for each tool ---------- */

const toolHints: Partial<Record<string, () => string>> = {
  stamp: () =>
    tr(
      'Stamp: click anywhere on the CV to stamp it. Only you can see your stamps. Tap it again to put it down.',
      'Stempel: klik ergens op het cv om te stempelen. Alleen jij ziet je stempels. Tik nog eens om hem weg te leggen.',
    ),
  pen: () =>
    tr(
      'Pen: draw on my CV, I don’t mind. Only you can see it. Tap it again to put it down.',
      'Pen: teken gerust op mijn cv. Alleen jij ziet het. Tik nog eens om hem weg te leggen.',
    ),
}
const hinted = new Set<string>(JSON.parse(localStorage.getItem('annotated:hints') ?? '[]') as string[])
onTool((tool) => {
  const hint = toolHints[tool]
  if (!hint || hinted.has(tool)) return
  hinted.add(tool)
  localStorage.setItem('annotated:hints', JSON.stringify([...hinted]))
  toast(hint(), { doodle: tool as 'stamp' | 'pen', ms: 4500 })
})

setupShortcuts({
  nextUnread: () => openStory(order.find((id) => !progress.has(id)) ?? order[0]),
})

setupPostcard(
  (text) => toast(text, { doodle: 'mail' }),
  () => {
    const n = stamps.count
    if (getLang() === 'nl') {
      const stamped = n ? ` en je stempelde mijn cv ${n} keer` : ''
      return `P.S. Je vond ${progress.size} van de ${order.length} verhalen${stamped}.`
    }
    const stamped = n ? `, and you stamped my CV ${n} time${n === 1 ? '' : 's'}` : ''
    return `P.S. You found ${progress.size} of ${order.length} stories${stamped}.`
  },
)

setupClock()
setupGreeting()

/* ---------- English or Dutch ---------- */

const langButton = document.querySelector<HTMLButtonElement>('[data-action="lang"]')!
// The label offers the other language, in that language.
const syncLang = () => {
  langButton.setAttribute('aria-pressed', String(getLang() === 'nl'))
  langButton.querySelector('.lang__label')!.textContent = tr('in het Nederlands?', 'in English?')
}
langButton.addEventListener('click', () => setLang(getLang() === 'nl' ? 'en' : 'nl'))
onLang(() => {
  syncLang()
  syncLamp()
})
translate(document.body)
syncLang()
