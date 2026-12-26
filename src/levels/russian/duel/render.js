import { drawBather } from '../../../art/bather.js'
import { drawImpact } from './impact.js'
import { drawProp } from './props.js'

const floor = 412
const mint = '#aaffdc'
const gold = '#ffcd66'
const inRange = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

function caption(c, text, x, y, color, size = 15) {
  c.save()
  c.font = size + 'px "Press Start 2P", monospace'
  c.textAlign = 'center'
  const half = c.measureText(text).width / 2 + 6
  x = inRange(x, half + 14, 946 - half)
  c.strokeStyle = '#251023'
  c.lineWidth = 6
  c.strokeText(text, x, y)
  c.fillStyle = color
  c.fillText(text, x, y)
  c.restore()
}

// Камера слегка наезжает при сближении. Оба бойца остаются в кадре.
function camera(c, f) {
  const near = Math.max(0, 1 - Math.abs(f.hero.x - f.boss.x) / 550)
  const fx = f.fx.at(-1)
  const strength = fx?.kind === 'light' ? 4 : 9
  const shake = fx ? Math.max(0, 1 - fx.age / .22) ** 2 * strength : 0
  const zoom = 1.04 + .115 * near + shake * .003
  const cx = (f.hero.x + f.boss.x) / 2
  const focalX = (zoom - 1) * cx
  const dx = inRange(-focalX + shake * Math.cos((fx?.age ?? 0) * 116), (1-zoom)*960, 0)
  const dy = (1 - zoom) * 361 + shake * Math.sin(fx?.age * 152 || 0)
  c.translate(Math.round(dx), Math.round(dy))
  c.scale(zoom, zoom)
  // Двигаем уже нарисованный фон вместе с камерой.
  c.drawImage(c.canvas, 0, 0, 960, 480)
}

function warning(c, x, half, progress) {
  c.fillStyle = '#ff59283e'
  c.fillRect(x - half, floor - 19, half * 2, 31)
  c.fillStyle = '#ff7435'
  for (let i = -half; i < half; i += 14) c.fillRect(x + i, floor + 6, 9, 4)
  c.fillStyle = '#ffe98e'
  c.fillRect(x - half, floor + 6, half * 2 * progress, 4)
}

function hazard(c, p, time) {
  const t = p.age - p.warning
  if (p.kind === 'bucket') {
    warning(c, p.x, 74, Math.min(1, p.age / (p.warning + .46)))
    caption(c, 'В СТОРОНУ!', inRange(p.x, 157, 803), 178, gold)
    c.fillStyle = '#ffb55b60'
    for (let i = 0; i < 16; i++) c.fillRect(p.x - 2, 90 + i * 20 + (time*125)%20, 4, 9)
    drawProp(c, p.kind, p.x, p.y, Math.sin(time * 17) * .27 + (t > 0 ? t * 9 : 0))
  } else {
    if (t < 0) caption(c, p.dir > 0 ? 'УГОЛЬ →' : '← УГОЛЬ', p.dir > 0 ? 170 : 790, 322, gold)
    const x = t < 0 ? (p.dir > 0 ? 69 : 891) : p.x
    c.fillStyle = '#ff8b3c'
    for (let i = 0; i < 12; i++) c.fillRect(x - p.dir * (i * 5), p.y + 7 * Math.sin(time*30 + i), 8, 5)
    drawProp(c, 'coal', x, p.y, t * 10 * p.dir)
  }
}

function trail(c, body, kind, color) {
  if (body.swing < .06) return
  c.save()
  c.translate(body.x, floor - body.h - 52)
  c.scale(body.dir, 1)
  c.globalAlpha = Math.min(1, body.swing * 1.7)
  const reach = kind === 'heavy' ? 151 : 128
  for (let i = 0; i < 2; i++) {
    c.beginPath()
    c.arc(15, 0, reach - i * 14, -1.55, kind === 'air' ? .8 : .15)
    c.lineWidth = i === 0 ? 7 : 3
    c.strokeStyle = i === 0 ? color : '#fffdce'
    c.stroke()
  }
  c.restore()
}

function fighter(c, actor, boss, time, hat, heavy) {
  const { x, h, dir, swing, hurt } = actor
  const walk = boss ? actor.walk : Math.min(1, Math.abs(actor.vx) / 330)
  const dash = actor.dash > 0
  const scale = boss ? 1.32 : 1.1
  const opts = { boss, time, hat, walk: h ? 0 : walk, flip: dir < 0, scale, swing, broom: !heavy }
  if (h) {
    c.fillStyle = '#231323ba'
    c.beginPath()
    c.ellipse(x, floor, 44 - h * .11, 6, 0, 0, 2*Math.PI)
    c.fill()
  }
  c.save()
  c.translate(x, floor - h)
  if (dash) {
    for (let n = 3; n > 0; n--) {
      c.globalAlpha = .35 / n
      drawBather(c, -n * Math.sign(actor.vx) * 27, 0, opts)
    }
    c.globalAlpha = 1
  }
  const lean = hurt > 0 ? -.18 : dash ? .34 : swing * .12 + (boss ? 0 : walk * .07)
  c.rotate(lean * dir)
  c.scale(1 + Math.max(0,hurt) * .49, 1 - Math.max(0,hurt) * .46)
  drawBather(c, 0, 0, opts)
  if (heavy) {
    c.scale(dir, 1)
    c.translate(40, -56)
    c.rotate(-1.18 + swing * 1.25)
    drawProp(c, 'ladle', 37, 0)
  }
  c.restore()
}

export function drawDuel(ctx, f, hat) {
  const { hero, boss, action, attack, time } = f
  ctx.save()
  camera(ctx, f)
  ctx.fillStyle = '#ff784544'
  ctx.fillRect(0, 396, 186, 24)
  if (hero.x < 186 && !hero.h) caption(ctx, 'ЖАР!', hero.x, 245, '#ff8040')
  if (attack) {
    const t = 1 - attack.until / attack.windup
    if (attack.kind === 'slam') warning(ctx, attack.target, 114, t)
    else {
      const half = attack.kind === 'swat' ? 90 : 119
      warning(ctx, boss.x + boss.dir * half, half, t)
    }
  }
  for (const d of f.dust) {
    ctx.fillStyle = '#fcd49a76'
    for (let i = 0; i < 8; i++) {
      const size = (1-d.age/.26) * (12 + i)
      ctx.fillRect(d.x + d.dir * i * 39 * d.age, floor - d.age * (i%4)*47, size, size)
    }
  }
  trail(ctx, boss, 'light', '#ff8042')
  fighter(ctx, boss, true, time)
  trail(ctx, hero, action?.kind, mint)
  fighter(ctx, hero, false, time, hat, action?.kind === 'heavy')
  if (f.prop) hazard(ctx, f.prop, time)
  for (const event of f.fx) drawImpact(ctx, event)
  ctx.restore()
  const last = f.fx.at(-1)
  if (attack) {
    const label = { sweep: 'ПРЫГАЙ!', slam: 'ОТОЙДИ!', rush: 'РЫВОК!', swat: 'ЗАМАХ!' }[attack.kind]
    caption(ctx, label, 480, 103, attack.until < .2 ? '#ff8a5c' : gold, 20)
  } else if (last?.kind === 'parry') caption(ctx, 'ОТБИТО!', 480, 103, mint, 22)
  if (f.combo > 1) {
    const size = 17 + Math.round(6 * Math.max(0, f.streak - .81) / .37)
    caption(ctx, '×' + f.combo + ' СЕРИЯ', 136, 103, f.combo >= 5 ? gold : mint, size)
  }
}
