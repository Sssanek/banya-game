let context, master, noise
let volume = 0.5

export function setVolume(value) {
  if (!Number.isFinite(value)) return
  volume = Math.max(0, Math.min(1, value))
  if (master) master.gain.setTargetAtTime(volume, context.currentTime, 0.005)
}

export function sfx(name, variant = 0) {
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
  function play(source, output, duration, peak, attack = 0.002, hold = 0) {
    const envelope = context.createGain()
    envelope.gain.setValueAtTime(0, now)
    envelope.gain.linearRampToValueAtTime(peak, now + attack)
    if (hold) envelope.gain.linearRampToValueAtTime(peak * .8, now + attack + hold)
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

  // Короткий озвученный слог. Высота голоса и резонанс гласной независимы.
  function syllable(boss) {
    const pitch = (boss ? 87 : 184) + (variant % 7) * (boss ? 3 : 7)
    const duration = boss ? .126 : .086
    const source = context.createOscillator()
    source.type = boss ? 'sawtooth' : 'square'
    source.frequency.setValueAtTime(pitch * (boss ? 1.13 : .88), now)
    source.frequency.linearRampToValueAtTime(pitch, now + .019)
    source.frequency.linearRampToValueAtTime(pitch * (boss ? .84 : 1.07), now + duration)
    const throat = context.createBiquadFilter()
    throat.type = 'bandpass'
    throat.Q.value = boss ? 1.8 : 2.3
    throat.frequency.value = (boss ? 320 : 690) + (variant % 4) * 64
    source.connect(throat)
    play(source, throat, duration, boss ? .26 : .13, .009, boss ? .064 : .038)
  }

  switch (name) {
    case 'boss': syllable(true); break
    case 'hero': syllable(false); break
    case 'smash': rustle(1300, .24, .36, .005); pop(144, 42, .21, .27); break
    case 'dash': rustle(1040, .24, .36, .045); rustle(3200, .14, .15, .026); break
    case 'chain': pop(470 + Math.min(variant, 12) * 42, 250, .077, .08); break
    case 'move': rustle(2300, 0.045, 0.24); break
    case 'select': pop(690, 185, 0.09, 0.16); break
    case 'hit': rustle(3100, 0.16, 0.42); pop(320, 90, 0.085, 0.18); break
    case 'hurt': rustle(650, 0.14, 0.32); pop(185, 48, 0.24, 0.24); break
    case 'steam': rustle(4400, 0.48, 0.26, 0.055); break
    case 'item': pop(235, 990, 0.145, 0.17); break
    case 'end': rustle(1200, 0.28, 0.36); pop(230, 42, 0.42, 0.26); break
  }
}
