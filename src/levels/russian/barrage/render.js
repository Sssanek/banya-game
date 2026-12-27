import { drawBather } from '../../../art/bather.js'
import { drawAtmosphere } from '../duel/atmosphere.js'
import { drawImpact } from '../duel/impact.js'
import { drawProp } from '../duel/props.js'
import { castPose, shot as autoShot } from './cast.js'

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

function dodgeCue(c, x, y, { age, warning }, safe, key, label) {
  c.save()
  c.fillStyle = ink
  c.fillRect(x - 64, y - 24, 128, 45)
  if (safe) {
    caption(c, 'СТОЙ!', x, y + 1, mint, 16)
  } else {
    caption(c, label, x + 15, y, '#fff5d0')
    c.fillStyle = gold
    c.fillRect(x - 58, y - 20, 24, 24)
    c.fillStyle = ink
    c.textAlign = 'center'
    c.font = '16px "Press Start 2P", monospace'
    c.fillText(key, x - 46, y)
  }
  c.fillStyle = '#653047'
  c.fillRect(x - 58, y + 9, 116, 6)
  c.fillStyle = safe ? mint : gold
  c.fillRect(x - 58, y + 9, snap(116 * (1 - age / warning)), 6)
  c.restore()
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
  if (charging) {
    const left = hero.x > gap
    dodgeCue(ctx, snap(gap), hero.y > 320 ? 251 : 379, steam, steam.safe,
      left ? 'A' : 'D', left ? 'ВЛЕВО' : 'ВПРАВО')
  }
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

function bucketFlight({ x, y, age, warning, release }, boss) {
  if (age < release || age >= warning) return null
  const t = (age - release) / (warning - release)
  const fromX = boss.x + boss.dir * 72
  const ground = boss.y + (y - boss.y) * t
  const lift = (100 + 360 * t) * (1 - t)
  return { x: snap(fromX + (x - fromX) * t), y: snap(ground - lift), ground, t }
}

function bucketTarget(c, arena, { x, y, age, warning, radius }, flight) {
  const p = age / warning
  c.save()
  c.clip(arena)
  c.translate(snap(x), snap(y))
  c.beginPath()
  c.arc(0, 0, radius, 0, Math.PI * 2)
  if (p < 1) {
    c.fillStyle = '#ff452955'
    c.fill()
    c.strokeStyle = '#ff542e'
    c.lineWidth = 6
    c.stroke()
    c.strokeStyle = '#fff4af'
    c.setLineDash([12, 12])
    c.lineDashOffset = -snap(age * 48)
    c.lineWidth = 3
    c.stroke()
    c.setLineDash([])
    c.beginPath()
    c.arc(0, 0, radius * (1 - p), 0, Math.PI * 2)
    c.strokeStyle = gold
    c.stroke()
    c.fillStyle = gold
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      const r = radius + 8 - snap(p * 14)
      for (let j = 0; j < 3; j++) c.fillRect(r + j * 4, -2 - j * 4, 4, 4 + j * 8)
    }
  } else {
    c.fillStyle = '#ff682f80'
    c.fill()
  }
  c.restore()
  if (flight) {
    c.fillStyle = '#160e1da0'
    c.beginPath()
    c.ellipse(flight.x, flight.ground, 14 + 10 * flight.t, 5, 0, 0, 2 * Math.PI)
    c.fill()
  }
}

function drawBucket(c, a, boss, flight) {
  const { x, y, age, warning, radius } = a
  if (age < warning) {
    // Уводим надпись от дуги полёта, чтобы ведро не заслонило её перед ударом.
    const side = x < 166 ? 1 : x > 794 ? -1 : boss.dir
    caption(c, 'ВЕДРО!', snap(x + side * 110), snap(y + (y < 318 ? 80 : -82)), gold)
    if (!flight) return
    const { x: bx, y: by, t } = flight
    for (let i = 0; i < 6; i++) {
      const dt = (age * 6 + i / 6) % 1
      c.fillStyle = i % 2 ? '#ff913e' : '#ffe78d'
      c.fillRect(bx - boss.dir * snap(8 + i * 7), by - snap(dt * 40), 6, 6)
    }
    drawProp(c, 'bucket', bx, by, boss.dir * (-0.3 + 3.6 * t))
    return
  }
  const p = Math.min(1, (age - warning) / a.active)
  c.save()
  c.translate(x, y)
  c.globalAlpha = 1 - p * p
  c.strokeStyle = '#ffdb80'
  c.lineWidth = 9 - 6 * p
  c.beginPath()
  c.arc(0, 0, radius * (1 - (1 - p) ** 3), 0, 2 * Math.PI)
  c.stroke()
  for (let i = 0; i < 26; i++) {
    const angle = i * 2.4
    const r = (radius + i * 5 % 28) * p
    const dx = snap(Math.cos(angle) * r)
    const dy = snap(Math.sin(angle) * r * 0.64 - (i * 13 % 76) * p * (1 - p) * 4)
    c.fillStyle = ['#ff7829', gold, '#fff3cd'][i % 3]
    c.fillRect(dx - 4, dy, 8, 8 + (i % 3) * 4)
  }
  c.restore()
}

function rushLane(c, arena, boss, hero) {
  const a = boss.attack
  const { row, dir, halfWidth, warning, age, crossing } = a
  if (age >= warning + crossing) return
  const charging = age < warning
  c.save()
  c.clip(arena)
  c.translate(boss.x, snap(row))
  c.scale(dir, 1)
  const left = charging ? -960 : -36
  c.fillStyle = '#ff442b5c'
  c.fillRect(left, -halfWidth, 1920, halfWidth * 2)
  c.fillStyle = gold
  for (const sign of [-1, 1]) {
    const y = sign * halfWidth
    for (let x = left; x < 960; x += 32) c.fillRect(x, y - 2, 20, 4)
  }
  for (let x = left + snap(age * 120 % 84); x < 960; x += 84) {
    for (let i = -3; i <= 3; i++) c.fillRect(x - Math.abs(i) * 4, i * 4, 8, 4)
  }
  c.restore()
  if (charging) {
    const up = row > 320
    const clear = Math.abs(hero.y - row) >= halfWidth + hero.radius
    dodgeCue(c, 480, 128, a, clear, up ? 'W' : 'S', up ? 'ВВЕРХ' : 'ВНИЗ')
    return
  }
  c.save()
  c.translate(boss.x, row)
  c.scale(dir, 1)
  for (let i = 0; i < 13; i++) {
    const t = (age * 6 + i * 0.31) % 1
    c.fillStyle = i % 2 ? '#ffce6aa0' : '#fff3cdd6'
    c.fillRect(-snap(t * 126 + 40), i * 9 - 84, snap(52 * t + 5), 3)
  }
  c.lineWidth = 6
  c.strokeStyle = '#adf26a'
  c.beginPath()
  c.arc(42, -22, 86, -1.32, 0.55)
  c.stroke()
  for (let i = 0; i < 12; i++) {
    c.fillStyle = i % 2 ? '#64aa42' : '#b5eb5e'
    c.fillRect(-snap((age * 600 + i * 13) % 152), 31 - i * 17 % 42, 9, 5)
  }
  c.restore()
}

function drawBoss(c, { boss, time, impacts }, heat) {
  const { dir, charge, swing, attack, x, y, lift } = boss
  const broom = attack?.kind === 'rush'
  const bucket = attack?.kind === 'bucket'
  const pulse = impacts.some(e => e.kind === 'light' && e.age < 0.09)
  c.save()
  if (lift > 0) {
    c.fillStyle = '#160e1dbb'
    c.beginPath()
    c.ellipse(x, y, 48 - 0.26 * lift, 7, 0, 0, Math.PI * 2)
    c.fill()
  }
  const gear = bucket ? 'bucket' : broom ? 'broom' : 'ladle'
  // Вынос руки начинается перед выпуском. Ведро до самого броска в руке.
  const wind = attack && !bucket && !attack.released
    ? Math.max(0, 1 - (attack.warning - attack.age) / .12) : 0
  const tip = drawBather(c, snap(x), snap(y-lift), {
    ...boss.motion, time, heat, boss:true, gear, flip:dir < 0, scale:1.12, lift,
    charge:charge*(1-wind), swing:Math.max(swing, wind),
    released:attack?.released, rush:broom, hurt:pulse ? .13 : 0,
  })
  c.translate(tip.x, tip.y)
  if (charge) {
    for (let i = 0; i < 9; i++) {
      const angle = time * 3 + i * 0.7
      const r = 43 - ((i * 3 + time * 8) % 9) * 3
      c.fillStyle = i % 2 ? gold : '#fff3ba'
      const size = 2 + snap(charge * 5)
      c.fillRect(snap(Math.cos(angle) * r), snap(Math.sin(angle) * r), size, size)
    }
  }
  c.restore()
}

function drawHero(c, { hero, boss, time, hat, shot, splash }, heat) {
  // Брызги остаются в месте броска, даже если герой сразу сделал рывок.
  const t = (autoShot.period-shot)/.14
  if (splash && t < 1) {
    for (let i = -1; i <= 1; i++) {
      const px = splash.x + (12*splash.dir + 20*i)*t
      const py = splash.y - (48-9*Math.abs(i))*t + 33*t*t
      c.fillStyle = i ? '#5fead4' : '#dcfffc'
      const size = Math.ceil(4*(1-t))
      c.fillRect(snap(px), snap(py), size, size)
    }
  }
  const { x, y, motion, hurt, dash, dir, cooldown, radius } = hero
  const scale = 0.625 + (y - 232) / 960
  const aim = (x > boss.x ? -1 : 1) * motion.facing
  const options = {
    ...motion, time, heat, hat, scale, flip:motion.facing < 0, aim, gear:'ladle', hurt, dash,
    ...castPose(shot),
  }
  c.save()
  c.translate(snap(x), snap(y))
  if (dash) {
    c.save()
    c.rotate(Math.atan2(dir.y, dir.x))
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? '#6bf4cdad' : '#fff8cdaa'
      c.fillRect(-94 + (i * 37 + snap(500 * dash)) % 50, -26 + i * 8, 10 + i * 4, 3)
    }
    c.restore()
  }
  drawBather(c, 0, 26, options)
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
  const speed = Math.hypot(vx, vy)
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
  let dx = hurt ? (x > 480 ? -64 : 64) : -dir * 108
  if (!hurt && y < 200 && (x + dx < 304 || x + dx > 600)) dx = x < 480 ? 158 : -158
  const labelX = Math.max(48, Math.min(912, x + dx))
  caption(c, label, snap(labelX), snap(y - (hurt ? 46 : 0) - 78 * age), hurt ? '#ff9757' : mint, 12)
}

export function drawBarrage(c, state, heat = {}) {
  const { time, drops, boss, impacts } = state
  const { attack, charge } = boss
  const flight = attack?.kind === 'bucket' && bucketFlight(attack, boss)
  const arena = new Path2D('M178 178H782L950 458H10Z')
  drawBench(c, arena, time)
  drawAtmosphere(c, state)
  if (attack?.kind === 'steam') drawSteam(c, arena, attack, state.hero)
  if (attack?.kind === 'fan' && !attack.released) drawFan(c, attack, charge)
  if (attack?.kind === 'bucket') bucketTarget(c, arena, attack, flight)
  if (attack?.kind === 'rush') rushLane(c, arena, boss, state.hero)
  drawBoss(c, state, heat.boss)
  drawHero(c, state, heat.player)
  if (attack?.kind === 'bucket') drawBucket(c, attack, boss, flight)
  for (const effect of impacts) impact(c, effect)
  for (const drop of drops) drawDrop(c, drop)
}
