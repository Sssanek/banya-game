// «Слоновья нога», 140 BPM, 4/4. Номера тактов с нуля.
const bar = 4 * 60 / 140
const sections = [
  { start: 0, loop: 8, end: 24, gain: .19 }, // Вступление в лобби звучит один раз.
  { start: 16, end: 32, gain: .25 },
  { start: 32, end: 64, gain: .22 },
  { start: 64, end: 104, gain: .23 },
]

let context, channel, duck, buffer, playing
let volume = .7, section = sections[0], offset = 0, since = null, paused = false

export function setMusicVolume(value) {
  if (!Number.isFinite(value)) return
  volume = Math.max(0, Math.min(1, value))
  if (channel) channel.gain.setTargetAtTime(volume, context.currentTime, .015)
}

export async function connectMusic(audio, master) {
  context = audio
  channel = context.createGain()
  channel.gain.value = volume
  duck = context.createGain()
  duck.connect(channel).connect(master)
  document.addEventListener('visibilitychange', sync)
  try {
    const response = await fetch(new URL('./slonovia-noga.mp3', import.meta.url))
    if (!response.ok) throw Error(response.statusText)
    buffer = await context.decodeAudioData(await response.arrayBuffer())
    // Пока декодировали, игрок мог начать бой или сменить полку.
    sync()
  } catch (error) {
    console.warn('Саундтрек недоступен', error)
  }
}

export function duckMusic() {
  if (!playing) return
  const now = context.currentTime
  duck.gain.cancelScheduledValues(now)
  duck.gain.setTargetAtTime(.55, now, .027)
  duck.gain.setTargetAtTime(1, now + .2, .12)
}

export function playMusic(phase, intro = 0) {
  section = sections[phase]
  // Начинаем чуть раньше, чтобы сильная доля пришлась на конец заставки.
  offset = section.start * bar - intro
  // В лобби и на тренировке первую долю можно дождаться без пропуска звука.
  since = intro ? context?.currentTime ?? 0 : null
  paused = false
  sync()
}

export function pauseMusic(value) {
  if (paused === value) return
  paused = value
  sync()
}

function sync() {
  if (!context) return
  const now = context.currentTime
  if (playing) {
    const { source, gain } = playing
    gain.cancelScheduledValues(now)
    gain.setTargetAtTime(0, now, .035)
    source.stop(now + .18)
    playing = null
  }
  if (paused || document.hidden) {
    if (since !== null) offset += now - since
    since = null
    return
  }
  if (!buffer) return
  since ??= now

  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.loopStart = (section.loop ?? section.start) * bar
  source.loopEnd = section.end * bar
  const position = offset + now - since
  const length = source.loopEnd - source.loopStart
  const seek = position < source.loopEnd ? position : source.loopStart + (position - source.loopEnd) % length
  const fade = context.createGain()
  const gain = fade.gain
  gain.value = 0
  const lead = section.start * bar - seek
  if (lead > 0) {
    gain.setTargetAtTime(section.gain * .4, now, .08)
    gain.setTargetAtTime(section.gain, now + lead, .008)
  } else {
    gain.setTargetAtTime(section.gain, now, section === sections[0] ? .13 : .008)
  }
  source.connect(fade).connect(duck)
  source.start(now, seek)
  playing = { source, gain }
}
