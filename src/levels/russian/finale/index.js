import { drawBather } from '../../../art/bather.js'

export const title = 'Последний пар'
export const hint = 'A/D или ← → — выбеги из огня · После уклонения нажми пробел'

const cycle = 2.45

// Языки огня на сетке 8 × 8. Слои движутся с разной скоростью.
function flames(ctx, time, left, blast) {
  const colors = ['#991934d9', '#da3326', '#ff6822', '#ffaf28', '#ffe87a']
  const t = Math.floor(time * 18) / 18
  for (let i = 0; i < 120; i++) {
    const surge = left === (i < 60) ? blast * 155 : 0
    const wave = 96 + Math.abs(i - 60) + surge + 35 * Math.sin(i * 0.42 + t * 5)
    for (let layer = 0; layer < colors.length; layer++) {
      const flicker = 19 * Math.sin(i * 1.4 - t * 9 + layer) + 14 * Math.sin(i * 0.7 + t * 7)
      const height = Math.round((wave + flicker) * (1 - layer * 0.21) / 8) * 8
      ctx.fillStyle = colors[layer]
      ctx.fillRect(i * 8, 392 - height, 8, height)
    }
    const lift = (i * 117 + t * 102) % 315
    ctx.fillStyle = i % 2 ? '#ff9344' : '#ffe074'
    ctx.fillRect(i * 8 + 12 * Math.sin(i + t * 4), 385 - lift, 4, i % 3 ? 4 : 8)
  }
}

export function createPhase({ hat } = {}) {
  let x = 295, time = 0, attack = 1.75, strike = 0
  let left = true, counter = false, walk = 0

  function update(dt, input, hit) {
    const forward = input.down('KeyD') || input.down('ArrowRight')
    const back = input.down('KeyA') || input.down('ArrowLeft')
    walk = Number(forward !== back)
    x = Math.max(110, Math.min(850, x + (forward - back) * 440 * dt))
    time += dt
    strike -= dt
    if (attack > 1.05) left = x < 480
    attack -= dt
    if (attack <= 0) {
      attack += cycle
      counter = left !== (x < 480)
      if (!counter) hit('player', 0.9)
    }
    if (attack <= 1.25) counter = false
    if (counter && input.pressed('Space')) {
      counter = false
      strike = 0.28
      hit('boss', 0.76)
    }
  }

  function draw(ctx) {
    ctx.save()
    const warning = attack <= 1.05
    const blast = Math.max(0, (attack - 2.12) / 0.33)
    const recoil = Math.max(0, strike / 0.28)
    flames(ctx, time, left, blast)
    drawBather(ctx, 480 + recoil * Math.sin(time * 65) * 12, 386,
      { time, boss: true, scale: 2.45, flip: left, swing: blast })
    if (warning || blast > 0) {
      ctx.fillStyle = blast > 0 ? '#ff9936a8' : '#ff50183d'
      ctx.fillRect(left ? 0 : 480, 52, 480, 383)
      ctx.fillStyle = '#ffab46'
      ctx.fillRect(left ? 0 : 480, 425, 480, 10)
      ctx.fillStyle = '#76ffda'
      ctx.fillRect(left ? 480 : 0, 425, 480, 10)
    }
    drawBather(ctx, x, 426, { time, walk, hat, flip: x > 480, scale: 0.9, swing: recoil })
    if (strike > 0) {
      ctx.fillStyle = '#aaffdc'
      for (let i = 0; i < 32; i++) {
        const t = i / 32
        ctx.fillRect(x + (480 - x) * t, 368 - 165 * t - 42 * Math.sin(t * Math.PI), 12 * recoil, 12 * recoil)
      }
    }
    if (counter || warning || strike > 0) {
      ctx.textAlign = 'center'
      ctx.font = '24px "Press Start 2P", monospace'
      const center = warning ? (left ? 240 : 720) : 480
      ctx.fillStyle = '#250f21ec'
      ctx.fillRect(center - 108, 234, 216, 50)
      ctx.fillStyle = warning ? '#ffbe6a' : '#a0ffe3'
      const cue = warning ? (left ? 'БЕГИ →' : '← БЕГИ') : (counter ? 'ПРОБЕЛ!' : 'БАХ!')
      ctx.fillText(cue, center, 271)
    }
    ctx.restore()
  }
  return { update, draw }
}
