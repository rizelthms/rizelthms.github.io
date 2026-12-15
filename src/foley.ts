/**
 * Foley for the pencil case, made live with Web Audio rather than played from
 * files, so each sound follows what the hand is doing: the pen scratches
 * louder and brighter the faster it moves, the sponge swishes with the scrub
 * and pops a bubble now and then, and every stamp lands a little differently.
 */

let ctx: AudioContext | null = null
let out: GainNode | null = null
let noise: AudioBuffer | null = null

/** Made on first use, which is always inside a tap or a click. */
function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    out = ctx.createGain()
    out.gain.value = 0.9
    // a soft limiter, so a flurry of stamps never clips
    const limit = ctx.createDynamicsCompressor()
    limit.threshold.value = -10
    limit.ratio.value = 6
    out.connect(limit).connect(ctx.destination)
    noise = grainyNoise(ctx)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, out: out!, noise: noise! }
}

/** Two seconds of white noise with a paper-like grain: little bursts and gaps. */
function grainyNoise(ac: AudioContext) {
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
  const data = buf.getChannelData(0)
  let grain = 1
  for (let i = 0; i < data.length; i++) {
    if (i % 90 === 0) grain = 0.35 + Math.random() ** 2 * 1.3
    data[i] = (Math.random() * 2 - 1) * grain
  }
  return buf
}

function source(ac: AudioContext, buf: AudioBuffer, loop = false) {
  const src = ac.createBufferSource()
  src.buffer = buf
  src.loop = loop
  src.playbackRate.value = 0.9 + Math.random() * 0.2
  return src
}

function filter(ac: AudioContext, type: BiquadFilterType, freq: number, q = 0.7) {
  const f = ac.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  return f
}

/** A short noise burst through a band: knocks, slaps and peels. */
function burst(at: number, freq: number, q: number, gain: number, length: number) {
  const { ctx, out, noise } = audio()
  const src = source(ctx, noise)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + 0.002)
  env.gain.exponentialRampToValueAtTime(0.0001, at + length)
  src.connect(filter(ctx, 'bandpass', freq, q)).connect(env).connect(out)
  src.start(at, Math.random() * 1.5, length + 0.05)
}

/** A falling tone: the body of a thud. */
function thud(at: number, from: number, to: number, gain: number, length: number) {
  const { ctx, out } = audio()
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + length)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + 0.004)
  env.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(env).connect(out)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

/**
 * A rubber stamp: the wooden handle knocks, the pad thuds into the paper
 * against the desk, the sheet slaps, and the rubber peels off a moment later.
 */
export function stampSound() {
  const { ctx } = audio()
  const t = ctx.currentTime + 0.005
  const w = 0.9 + Math.random() * 0.2
  burst(t, 1300 * w, 6, 0.35, 0.03) // handle knock
  thud(t, 150 * w, 52, 0.9, 0.14) // pad into the desk
  burst(t, 3200 * w, 0.8, 0.45, 0.05) // paper slap
  burst(t + 0.16 + Math.random() * 0.05, 2600 * w, 2.5, 0.1, 0.07) // the tacky peel
}

/** A snowball hitting the desk: a soft, crunchy puff with a little weight behind it. */
export function splatSound() {
  const { ctx } = audio()
  const t = ctx.currentTime + 0.005
  const w = 0.85 + Math.random() * 0.3
  thud(t, 120 * w, 60, 0.45, 0.09) // the weight of it
  burst(t, 1700 * w, 0.7, 0.5, 0.12) // the snow bursting apart
  burst(t + 0.03, 4200 * w, 1.2, 0.18, 0.08) // icy crunch
}

/** A soapy bubble popping: a tiny rising chirp. */
function pop(gain: number) {
  const { ctx, out } = audio()
  const t = ctx.currentTime
  const f = 900 + Math.random() * 1600
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(f, t)
  osc.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.025)
  const env = ctx.createGain()
  env.gain.setValueAtTime(gain, t)
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
  osc.connect(env).connect(out)
  osc.start(t)
  osc.stop(t + 0.05)
}

/** "Squeaky clean": a wet finger drawn across a clean sheet. */
export function squeak() {
  const { ctx, out } = audio()
  const t = ctx.currentTime + 0.02
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(1500, t)
  osc.frequency.exponentialRampToValueAtTime(2300, t + 0.12)
  osc.frequency.exponentialRampToValueAtTime(1900, t + 0.26)
  const wobble = ctx.createOscillator()
  wobble.frequency.value = 38
  const depth = ctx.createGain()
  depth.gain.value = 60
  wobble.connect(depth).connect(osc.frequency)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.13, t + 0.03)
  env.gain.setValueAtTime(0.13, t + 0.2)
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
  osc.connect(filter(ctx, 'bandpass', 2000, 1.2)).connect(env).connect(out)
  for (const o of [osc, wobble]) {
    o.start(t)
    o.stop(t + 0.32)
  }
}

export interface Rub {
  /** How fast the tool is moving right now, in pixels per second. */
  move(speed: number): void
  stop(): void
}

/** A sound that lasts as long as a stroke and swells with its speed. */
function rub(shape: (ac: AudioContext, src: AudioNode) => AudioNode, loud: number, full: number, onMove?: (level: number) => void): Rub {
  const { ctx, out, noise } = audio()
  const src = source(ctx, noise, true)
  const level = ctx.createGain()
  level.gain.value = 0
  shape(ctx, src).connect(level).connect(out)
  src.start(ctx.currentTime, Math.random() * 1.5)
  let stopped = false
  return {
    move(speed) {
      if (stopped) return
      const x = Math.min(1, speed / full)
      level.gain.setTargetAtTime(loud * Math.sqrt(x), ctx.currentTime, 0.03)
      onMove?.(x)
    },
    stop() {
      if (stopped) return
      stopped = true
      level.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
      src.stop(ctx.currentTime + 0.3)
    },
  }
}

/** A felt-tip on paper: a dry, bright scratch with the paper's grain in it. */
export function penScratch(): Rub {
  let band: BiquadFilterNode
  return rub(
    (ac, src) => {
      band = filter(ac, 'bandpass', 3000, 1.4)
      return src.connect(filter(ac, 'highpass', 1400)).connect(band)
    },
    0.22,
    1400,
    (x) => band.frequency.setTargetAtTime(2400 + x * 2200, band.context.currentTime, 0.05),
  )
}

/** A wet sponge on paper: a soft, low swish, with bubbles popping in the lather. */
export function spongeSwish(): Rub {
  let wet: BiquadFilterNode
  return rub(
    (ac, src) => {
      wet = filter(ac, 'lowpass', 1100, 2.5)
      return src.connect(filter(ac, 'highpass', 220)).connect(wet)
    },
    0.27,
    900,
    (x) => {
      // the squelch: the low-pass breathes as the sponge drags and lets go
      wet.frequency.setTargetAtTime(700 + x * 900 + Math.random() * 300, wet.context.currentTime, 0.04)
      if (Math.random() < 0.07) pop(0.05 + Math.random() * 0.06)
    },
  )
}
