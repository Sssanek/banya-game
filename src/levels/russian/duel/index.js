import { drawBather } from '../../../art/bather.js'

export const title = 'Дуэль на вениках'
export const hint = 'A/D или ← → — шаг · Зажми пробел вблизи · Уходи из оранжевой зоны'

const bossX = 658
const reach = 152
const danger = 224

export function createPhase({ hat } = {}) {
  let x = 244, cooldown = 0, attack = 2.4, impact = 0
  let time = 0, walk = 0, hurt = 0

  function update(dt, input, hit) {
    const right = input.down('KeyD') || input.down('ArrowRight')
    const left = input.down('KeyA') || input.down('ArrowLeft')
    const next = Math.max(65, Math.min(bossX - 108, x + (right - left) * 350 * dt))
    walk = Number(next !== x)
    x = next
    time += dt
    hurt = Math.max(0, hurt - dt)
    // Слева каменка. Отсиживаться рядом с ней весь бой опасно.
    if (x < 290) hit('player', 0.28 * dt)
    cooldown = Math.max(-dt, cooldown - dt)
    impact -= dt
    if (cooldown <= 0 && (input.down('Space') || input.pressed('Space'))) {
      cooldown += 0.82
      if (bossX - x <= reach) {
        hit('boss', 0.32)
        impact = 0.18
      }
    }
    attack -= dt
    if (attack <= 0) {
      attack += 2.4
      if (bossX - x <= danger) {
        hit('player', 0.6)
        hurt = 0.22
        x -= 70
      }
    }
  }

  function sparks(ctx, center, color, progress) {
    const size = 10 - 8 * progress
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? color : '#fff7bd'
      const radius = 10 + (i % 3 ? 44 : 68) * progress
      ctx.fillRect(center + Math.cos(i * 2.4) * radius, 345 + Math.sin(i * 2.4) * radius, size, size)
    }
  }

  function draw(ctx) {
    const warning = attack < 0.78
    const lunge = Math.max(0, (attack - 2.12) / 0.28)
    const swing = Math.max(0, (cooldown - 0.56) / 0.26)
    ctx.save()
    ctx.fillStyle = '#f66c3633'
    ctx.fillRect(0, 389, 290, 34)
    for (let i = 0; i < 15; i++) {
      const lift = (time * 80 + i * 47) % 180
      ctx.fillStyle = i % 2 ? '#ff8843' : '#ffcd5b'
      ctx.fillRect(26 + (i * 91) % 240 + 12 * Math.sin(i + time * 4), 408 - lift, 4, 6 - lift / 30)
    }
    if (x < 290) {
      ctx.font = '16px "Press Start 2P", monospace'
      ctx.fillStyle = '#2a1022'
      ctx.fillText('У ПЕЧИ ЖАРЧЕ!', 160, 246)
      ctx.fillStyle = '#ffc179'
      ctx.fillText('У ПЕЧИ ЖАРЧЕ!', 160, 242)
    }
    ctx.fillStyle = warning ? '#ff823d66' : '#73ffe02b'
    const width = warning ? danger : reach
    ctx.fillRect(bossX - width, 408, width, 12)
    ctx.fillStyle = warning ? '#ffab52' : '#73ffe0'
    ctx.fillRect(bossX - width, 408, width, 3)
    if (warning) {
      ctx.fillRect(bossX - width, 416, width * (1 - attack / 0.78), 5)
      ctx.font = '32px "Press Start 2P", monospace'
      ctx.fillText('!', bossX - 16, 238 + Math.sin(time * 20) * 5)
    }
    drawBather(ctx, x + 10 * swing + 180 * hurt, 412, { time, walk, hat, swing })
    drawBather(ctx, bossX - lunge * 65 + Math.max(0, impact) * 75, 412,
      { time, boss: true, scale: 1.2, flip: true, swing: lunge })
    if (impact > 0) sparks(ctx, bossX - 40, '#52ffcd', 1 - impact / 0.18)
    if (hurt > 0) sparks(ctx, x + 66, '#ff7235', 1 - hurt / 0.22)
    ctx.restore()
  }
  return { update, draw }
}
