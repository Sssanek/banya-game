import { drawBath } from '../art/bath.js'
import { drawBather } from '../art/bather.js'
import { drawStall } from './stall.js'

function light(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius)
  glow.addColorStop(0, color)
  glow.addColorStop(1, '#f3872500')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 960, 480)
}

function mist(ctx, time) {
  // Облака идут вдоль горячего пола, от каменки к полкам.
  for (let i = 0; i < 18; i++) {
    const t = (time / (7 + i % 3) + i * .38) % 1
    const x = i * 83 % 870 + t * 145
    const y = 474 - t * (82 + 23 * (i % 4))
    ctx.fillStyle = i % 3 ? '#ffebc8' : '#dadfff'
    ctx.globalAlpha = Math.sin(t * Math.PI) * .066
    for (let row = 0; row < 9; row++) {
      const w = Math.floor((20 + 95 * t) * Math.sin((row + 1) * .313) / 4) * 4
      ctx.fillRect(Math.floor((x - w + 8 * Math.sin(row * .8 + i)) / 4) * 4, Math.floor(y / 4) * 4 - row * 5, 2*w, 5)
    }
  }
  ctx.globalAlpha = 1
}

function leaf(ctx, i, time) {
  const t = (time / (5 + i % 4) + i * .217) % 1
  const x = 490 + i * 113 % 480 - 106 * t + 18 * Math.sin(t * 18 + i)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(-18 + 490 * t))
  ctx.rotate(Math.round((t * 7 + i) * 8) / 8)
  ctx.scale(1, Math.cos(t * 19 + i))
  ctx.fillStyle = i % 3 ? '#839834' : '#dd8129'
  ctx.fillRect(-7, -3, 14, 6)
  ctx.fillRect(-4, -5, 8, 10)
  ctx.fillStyle = '#ffe67d'
  ctx.fillRect(-5, -1, 9, 2)
  ctx.restore()
}

export function drawRoom(ctx, screen, time, entering, sold, hat) {
  const shop = screen === 'shop' || screen === 'bag'
  ctx.save()
  const zoom = 1 + .042 * entering
  ctx.translate((1 - zoom) * (shop ? 260 : 680), (1 - zoom) * 250)
  ctx.scale(zoom, zoom)
  drawBath(ctx, 1, time)
  if (shop) {
    ctx.fillStyle = '#21102147'
    ctx.fillRect(0, 0, 960, 480)
    drawStall(ctx, time, sold, screen === 'bag', hat)
  } else {
    light(ctx, 745, 230, 353, '#ffab3b70')
    light(ctx, 490, 75, 175, '#8ddff65b')
    ctx.fillStyle = '#29102090'
    ctx.fillRect(490, 404, 460, 14)
    const swing = Math.sin(time * 1.6) * .09 + Math.sin(time * .5) * .03
    drawBather(ctx, 732, 405, { boss: true, flip: true, scale: 2.64, time, seated: true, swing })
    mist(ctx, Math.floor(time * 18) / 18)
    for (let i = 0; i < 9; i++) leaf(ctx, i, time)
  }
  ctx.restore()
}
