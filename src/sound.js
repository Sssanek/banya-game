let context, master, noise
let volume = 0.5

export function setVolume(value) {
  if (!Number.isFinite(value)) return
  volume = Math.max(0, Math.min(1, value))
  if (master) master.gain.setTargetAtTime(volume, context.currentTime, 0.005)
}

export function sfx(name) {
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!Audio || !volume) return
  const active = globalThis.navigator?.userActivation?.isActive
  try {
    if (!context) {
      if (active === false) return
      context = new Audio()
      master = context.createGain()
      master.gain.value = volume
      master.connect(context.destination)
    }
    if (context.state === 'suspended') {
      if (active === false) return
      context.resume().catch(() => {})
    }
  } catch { return }

  const now = context.currentTime
  function play(source, output, duration, peak, attack = 0.002) {
    const envelope = context.createGain()
    envelope.gain.setValueAtTime(0, now)
    envelope.gain.linearRampToValueAtTime(peak, now + attack)
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    output.connect(envelope).connect(master)
    source.start(now)
    source.stop(now + duration)
  }

  function pop(from, to, duration, peak) {
    const wave = context.createOscillator()
    wave.frequency.setValueAtTime(from, now)
    wave.frequency.exponentialRampToValueAtTime(to, now + duration * 0.65)
    play(wave, wave, duration, peak)
  }

  function rustle(frequency, duration, peak, attack) {
    if (!noise) {
      noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate)
      const samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    }
    const source = context.createBufferSource()
    source.buffer = noise
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    source.connect(filter)
    play(source, filter, duration, peak, attack)
  }

  switch (name) {
    case 'move': rustle(2300, 0.045, 0.24); break
    case 'select': pop(690, 185, 0.09, 0.16); break
    case 'hit': rustle(3100, 0.16, 0.42); pop(320, 90, 0.085, 0.18); break
    case 'hurt': rustle(650, 0.14, 0.32); pop(185, 48, 0.24, 0.24); break
    case 'steam': rustle(4400, 0.48, 0.26, 0.055); break
    case 'item': pop(235, 990, 0.145, 0.17); break
    case 'end': rustle(1200, 0.28, 0.36); pop(230, 42, 0.42, 0.26); break
  }
}
