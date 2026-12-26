import { drawBather } from '../../../art/bather.js'
import { drawAtmosphere } from '../duel/atmosphere.js'
import { drawImpact } from '../duel/impact.js'
import { drawProp } from '../duel/props.js'

const mint = '#aaffdc'
const gold = '#ffcd66'
const ink = '#251023'
const snap = n => 2 * Math.round(n / 2)

function caption(c, text, x, y, color, size = 14) {
  c.save()
  c.font = size + 'px "Press Start 2P", monospace'
  c.textAlign = 'center'
  c.lineWidth = 6
  c.strokeStyle = ink
  c.strokeText(text, x, y)
  c.fillStyle = color
  c.fillText(text, x, y)
  c.restore()
}

// Мокрые доски расширяются к передней кромке полка.
function drawBench(c, arena, time) {
  c.save()
  c.clip(arena)
  const rows = [178, 200, 226, 256, 290, 330, 376, 428, 458]
  for (let i = 0; i < rows.length - 1; i++) {
    const y = rows[i], h = rows[i + 1] - y
    c.fillStyle = ['#62342e', '#653630', '#573032'][i % 3]
    c.fillRect(0, y, 960, h)
    c.fillStyle = '#321c26'
    c.fillRect(0, y + h - 4, 960, 4)
    c.fillStyle = '#43252b'
    c.fillRect(0, y + h - 8, 960, 4)
    c.fillStyle = '#af6440'
    c.fillRect(0, y, 960, 2)
    for (let j = 0; j < 19; j++) {
      const x = (113 * j + i * 184) % 960
      c.fillStyle = ['#f69a5e30', '#30111f44', '#e6874c20'][j % 3]
      c.fillRect(x, y + 2 + snap((j * 17 + 3 * i) % (h - 12)), 18 + j * 38 % 98, 2)
    }
    const join = 480 + (i % 2 ? 1 : -1) * (90 + (i * 43) % 142)
    c.fillStyle = '#3e2029'
    c.fillRect(join, y, 4, h)
    for (const x of [join - 12, join + 12]) {
      c.fillRect(x, y + 6, 4, 4)
      c.fillStyle = '#d38c57'
      c.fillRect(x, y + 6, 4, 2)
      c.fillStyle = '#3e2029'
    }
  }
  const shade = c.createLinearGradient(0, 0, 960, 0)
  shade.addColorStop(0, '#ff782b66')
  shade.addColorStop(0.27, '#220f225e')
  shade.addColorStop(0.72, '#1b102461')
  shade.addColorStop(1, '#1c0c2299')
  c.fillStyle = shade
  c.fillRect(0, 178, 960, 280)
  for (let i = 0; i < 16; i++) {
    const x = 420 - i * 8 + (i * 31 % 94), y = 206 + i * 14
    c.fillStyle = Math.sin(time * 2 + i) > 0.6 ? '#bdebf741' : '#9dd2ff1c'
    c.fillRect(x, y, 20 + i * 18 % 78, 4)
    c.fillRect(x + 94, y, 36, 2)
  }
  c.restore()
  c.lineWidth = 6
  c.strokeStyle = '#281727'
  c.stroke(arena)
  c.lineWidth = 2
  c.strokeStyle = '#e89252'
  c.stroke(arena)
}

function steamCue(c, { gap, safe, age, warning }, hero) {
  const left = hero.x > gap
  const x = snap(gap), y = hero.y > 320 ? 251 : 379
  c.fillStyle = ink
  c.fillRect(x - 64, y - 24, 128, 45)
  if (safe) {
    caption(c, 'СТОЙ!', x, y + 1, mint, 16)
  } else {
    caption(c, left ? 'ВЛЕВО' : 'ВПРАВО', x + 15, y, '#fff5d0')
    c.fillStyle = gold
    c.fillRect(x - 58, y - 20, 24, 24)
    c.fillStyle = ink
    c.textAlign = 'center'
    c.font = '16px "Press Start 2P", monospace'
    c.fillText(left ? 'A' : 'D', x - 46, y)
  }
  c.fillStyle = '#653047'
  c.fillRect(x - 58, y + 9, 116, 6)
  c.fillStyle = safe ? mint : gold
  c.fillRect(x - 58, y + 9, snap(116 * (1 - age / warning)), 6)
}

function drawSteam(ctx, arena, steam, hero) {
  const { gap, age, front, halfGap, warning } = steam
  const charging = age < warning
  const pulse = Math.floor(age * 8) % 2
  ctx.save()
  // Клубы пара поднимаются над дальней кромкой ещё до удара.
  const inset = 178 - (front - 178) * 0.6
  for (let x = 26; x < 960; x += 34) {
    if (x < inset || x > 960 - inset || Math.abs(x - gap) < halfGap + 18) continue
    const lift = (x * 7 + Math.floor(age * 20) * 4) % 62
    const y = snap(front - 8 - lift)
    ctx.fillStyle = lift < 28 ? '#ffe4b799' : '#ffefd15c'
    ctx.fillRect(x - 14, y, 28, 8)
    ctx.fillRect(x - 10, y - 6, 16, 6)
    ctx.fillRect(x - 6, y - 10, 8, 4)
    ctx.fillRect(x + 2, y - 18, 6, 6)
  }
  ctx.clip(arena)
  ctx.fillStyle = steam.safe ? '#37ffc44a' : '#32ecda2e'
  ctx.fillRect(gap - halfGap, front, 2 * halfGap, 458 - front)
  for (const side of [-1, 1]) {
    const edge = gap + side * halfGap
    ctx.fillStyle = charging ? '#ff542649' : '#ff662929'
    ctx.fillRect(edge, front, side * 960, 458 - front)
    ctx.fillStyle = '#85ffda'
    ctx.fillRect(edge, front, -side * 4, 458 - front)
    // Стрелки остаются на границах прохода, даже если игрок уже внутри.
    for (let y = 246; y <= 410; y += 80) {
      if (y < front) continue
      for (let i = -2; i <= 2; i++) {
        ctx.fillRect(edge - side * (26 + pulse * 4 - Math.abs(i) * 4), y + i * 4, side * 8, 4)
      }
    }
    for (let d = 0; d < 960; d += 12) {
      const x = edge + side * d
      if (x < 0 || x > 960) break
      const lift = (d / 3 + Math.floor(age * 16) * 4) % 16
      ctx.fillStyle = '#ef5628'
      ctx.fillRect(x, front - 14, side * 12, 28)
      ctx.fillStyle = '#ffb448'
      ctx.fillRect(x, front - 10 - lift, side * 12, 20 + lift)
      ctx.fillStyle = '#fff2b0'
      ctx.fillRect(x, front - 6, side * 12, 10)
      if (charging && d % 36 === 0) {
        ctx.fillStyle = '#ffb448'
        ctx.fillRect(x, 424, side * 20, 4)
      }
    }
  }
  if (charging) steamCue(ctx, steam, hero)
  ctx.restore()
}

function drawFan(c, { x, y, angles }, charge) {
  c.save()
  c.translate(x, y)
  c.setLineDash([8, 8])
  c.lineDashOffset = -snap(charge * 16)
  c.lineWidth = 3
  c.strokeStyle = '#ffbe66'
  c.globalAlpha = 0.4 + charge * 0.45
  for (const angle of angles) {
    c.save()
    c.rotate(angle)
    c.beginPath()
    c.moveTo(20, 0)
    c.lineTo(72 + charge * 76, 0)
    c.stroke()
    c.restore()
  }
  c.restore()
}

function drawBoss(c, { dir, time, charge, swing, impacts }) {
  const pulse = impacts.some(e => e.kind === 'light' && e.age < 0.09)
  c.save()
  c.translate(480, 211)
  c.scale(dir * 1.12, pulse ? 1.06 : 1.12)
  c.rotate(swing * 0.09 - charge * 0.06)
  drawBather(c, 0, 0, { time, boss: true, broom: false })
  c.translate(39, -52)
  c.rotate(-0.88 - charge * 0.48 + swing * 0.92 + Math.sin(time * 4) * 0.05)
  drawProp(c, 'ladle', 37, 0)
  if (charge) {
    for (let i = 0; i < 9; i++) {
      const angle = time * 3 + i * 0.7
      const r = 43 - ((i * 3 + time * 8) % 9) * 3
      c.fillStyle = i % 2 ? gold : '#fff3ba'
      const size = 2 + snap(charge * 5)
      c.fillRect(60 + snap(Math.cos(angle) * r), snap(Math.sin(angle) * r), size, size)
    }
  }
  c.restore()
}

function drawHero(c, { hero, time, hat, shot }) {
  const { x, y, walk, hurt, dash, dir, cooldown, radius } = hero
  const scale = 0.52 + (y - 232) / 800
  const flip = x > 480
  const options = { time, hat, walk, scale, flip, broom: false }
  c.save()
  c.translate(snap(x), snap(y))
  if (dash) {
    for (let i = 3; i > 0; i--) {
      c.globalAlpha = 0.42 / i
      drawBather(c, -dir.x * 23 * i, 26 - dir.y * 23 * i, options)
    }
    c.globalAlpha = 1
    c.save()
    c.rotate(Math.atan2(dir.y, dir.x))
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? '#6bf4cdad' : '#fff8cdaa'
      c.fillRect(-94 + (i * 37 + snap(500 * dash)) % 50, -26 + i * 8, 10 + i * 4, 3)
    }
    c.restore()
  }
  c.save()
  c.translate(0, 26)
  c.rotate(dash ? 0.3 * dir.x : hurt * (flip ? 0.38 : -0.38))
  drawBather(c, 0, 0, options)
  c.scale(flip ? -scale : scale, scale)
  c.translate(39, -52)
  c.rotate(-1.1 + Math.max(0, shot - 0.22) * 5)
  c.scale(0.7, 0.7)
  drawProp(c, 'ladle', 36, 0)
  c.restore()
  if (cooldown) {
    c.fillStyle = ink
    c.fillRect(-25, 30, 50, 7)
    c.fillStyle = mint
    c.fillRect(-23, 32, Math.round(46 * (1 - cooldown / 0.73)), 3)
  }
  c.beginPath()
  c.arc(0, 0, radius, 0, 2 * Math.PI)
  c.strokeStyle = ink
  c.lineWidth = 5
  c.stroke()
  c.strokeStyle = dash ? '#fffbd2' : hurt ? '#ff7846' : mint
  c.lineWidth = 2.5
  c.stroke()
  c.restore()
}

function drawDrop(c, drop) {
  const { x, y, hot, vx, vy } = drop
  const color = hot ? '#ff7628' : '#47f7cd'
  const light = hot ? '#ffe26b' : '#e5ffff'
  c.save()
  c.translate(snap(x), snap(y))
  if (!hot) c.scale(0.65, 0.65)
  const speed = hot ? 210 : 680
  for (let i = 3; i > 0; i--) {
    const s = 9 - i * 2
    c.fillStyle = color + (i === 3 ? '6b' : 'bd')
    c.fillRect(snap(-vx / speed * i * 8) - s, snap(-vy / speed * i * 8) - s, s * 2, s * 2)
  }
  c.fillStyle = hot ? '#741e27' : '#15404a'
  c.fillRect(-12, -6, 24, 12)
  c.fillRect(-6, -12, 12, 24)
  c.fillRect(-9, -9, 18, 18)
  c.fillStyle = color
  c.fillRect(-10, -5, 20, 10)
  c.fillRect(-5, -10, 10, 20)
  c.fillRect(-8, -8, 16, 16)
  c.fillStyle = light
  c.fillRect(-6, -4, 12, 8)
  c.fillRect(-4, -6, 8, 12)
  c.fillStyle = '#fffde4'
  c.fillRect(-6, -6, 6, 5)
  c.restore()
}

function impact(c, effect) {
  const { x, y, kind, age, amount, dir } = effect
  const hurt = kind === 'hurt'
  const scale = hurt ? 0.68 : 0.4
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  drawImpact(c, { ...effect, x: 0, y: 0 })
  c.restore()
  if (age >= 0.34) return
  const label = '+' + amount.toFixed(2).replace('.', ',') + '%'
  const dx = hurt ? (x > 480 ? -64 : 64) : -dir * 108
  caption(c, label, snap(x + dx), snap(y - (hurt ? 46 : 0) - 78 * age), hurt ? '#ff9757' : mint, 12)
}

export function drawBarrage(c, state) {
  const { time, drops, fan, steam, charge, impacts } = state
  const arena = new Path2D('M178 178H782L950 458H10Z')
  drawBench(c, arena, time)
  drawAtmosphere(c, state)
  if (steam) drawSteam(c, arena, steam, state.hero)
  if (fan) drawFan(c, fan, charge)
  drawBoss(c, state)
  drawHero(c, state)
  for (const effect of impacts) impact(c, effect)
  for (const drop of drops) drawDrop(c, drop)
}
