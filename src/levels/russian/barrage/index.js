import { drawBather } from '../../../art/bather.js'

export const title = 'Ливень из ковшей'
export const hint = 'WASD или стрелки — уворачивайся от кипятка · Стрельба автоматическая'

export function createPhase({ hat } = {}) {
  let x = 480, y = 380, volley = 0.6, shot = 0, hurt = 0
  let time = 0, walk = 0, impact = 0
  let drops = []

  function launch(x, y, angle, speed, hot) {
    drops.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, hot })
  }

  function update(dt, input, hit) {
    const move = (key, arrow) => input.down('Key' + key) || input.down('Arrow' + arrow)
    const dx = move('D', 'Right') - move('A', 'Left')
    const dy = move('S', 'Down') - move('W', 'Up')
    walk = Number(dx !== 0 || dy !== 0)
    time += dt
    impact = Math.max(0, impact - dt)
    const step = 280 * dt / Math.max(1, Math.hypot(dx, dy))
    y = Math.max(232, Math.min(414, y + dy * step))
    const edge = 170 - (y - 232) * 0.6
    x = Math.max(edge, Math.min(960 - edge, x + dx * step))
    hurt -= dt
    volley -= dt
    shot -= dt
    if (volley <= 0) {
      volley += 0.94
      const aim = Math.atan2(y - 135, x - 480)
      for (let i = -6; i <= 6; i++) launch(480, 135, aim + i * 0.33, 210, true)
    }
    if (shot <= 0) {
      shot += 0.36
      launch(x, y, Math.atan2(90 - y, 480 - x), 680, false)
    }
    drops = drops.filter(drop => {
      drop.x += drop.vx * dt
      drop.y += drop.vy * dt
      if (!drop.hot && drop.y <= 105) {
        hit('boss', 0.23)
        impact = 0.14
        return false
      }
      if (drop.hot && hurt <= 0 && Math.hypot(x - drop.x, y - drop.y) < 23) {
        hit('player', 0.95)
        hurt = 0.35
        return false
      }
      return drop.x > -10 && drop.x < 970 && drop.y > 0 && drop.y < 490
    })
  }

  function draw(ctx) {
    ctx.save()
    const arena = new Path2D('M178 178H782L950 458H10Z')
    ctx.fillStyle = '#12423ce0'
    ctx.strokeStyle = '#8dffda91'
    ctx.fill(arena)
    ctx.stroke(arena)
    ctx.strokeStyle = '#8dffda42'
    ctx.stroke(new Path2D('M329 178L245 458M480 178V458M631 178L715 458M133 253H827M79 343H881'))
    drawBather(ctx, 480, 211 - impact * 35, { time, boss: true, scale: 1.15, flip: x < 480, swing: Math.max(0, (volley - 0.71) / 0.23) })
    drawBather(ctx, x, y + 26, { time, walk, hat, scale: y / 620, flip: x > 480, broom: false })
    if (impact > 0) {
      ctx.fillStyle = '#aeffde'
      const radius = 52 - 260 * impact
      for (let i = 0; i < 9; i++) ctx.fillRect(480 + Math.cos(i * 2.1) * radius, 110 + Math.sin(i * 2.1) * radius, 6, 6)
    }
    for (const drop of drops) {
      const r = drop.hot ? 10 : 5
      ctx.fillStyle = drop.hot ? '#ff662988' : '#63ffdc88'
      ctx.fillRect(drop.x - r - drop.vx * 0.025, drop.y - r - drop.vy * 0.025, r * 2, r * 2)
      ctx.fillStyle = drop.hot ? '#ff8e2a' : '#64ffd6'
      ctx.fillRect(drop.x - r, drop.y - r * 0.6, r * 2, r * 1.2)
      ctx.fillRect(drop.x - r * 0.6, drop.y - r, r * 1.2, r * 2)
      ctx.fillStyle = drop.hot ? '#ffec8f' : '#f5fffc'
      ctx.fillRect(drop.x - r / 2, drop.y - r / 2, r, r)
    }
    ctx.strokeStyle = hurt > 0 ? '#ff7846' : '#a0ffdf'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(x, y, 13 + Math.max(0, shot - 0.26) * 45, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
  return { update, draw }
}
