import { drawBather } from '../../../art/bather.js'
import { drawImpact } from './impact.js'
import { drawSwing } from './swing.js'
import { drawSpecial, rollingLog } from './specials.js'
import { drawProp } from './props.js'
import { drawAtmosphere, drawForeground, drawPlatforms } from './atmosphere.js'
import { airborne, base, canJumpUp } from './platforms.js'
import { arenaWidth, coalSpeed, dashDuration, dashSpeed, logSpeed, nearWall, roomBehind, specials, spinReach, steamRadius, steamVents } from './fight.js'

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

// Подсказка про прыжок появляется в момент, когда он спасёт от попадания.
function dodge({ hero, boss, attack, prop }) {
  if (hero.dash > 0) return
  const corner = nearWall(hero.x)
  if (attack?.kind === 'steam') {
    if (steamVents(attack.target).some(x => Math.abs(hero.x-x) < steamRadius)) return ['A/D', 'В ПРОСВЕТ!']
    return
  }
  if (airborne(hero)) return
  if (hero.platform && (prop?.kind === 'coal' || prop?.kind === 'log' || attack?.kind === 'log')) return
  if (attack && base(hero) !== base(boss)) return
  if (attack?.kind === 'log' && (hero.x-boss.x) * boss.dir > 0) {
    const eta = attack.until + (Math.abs(hero.x - boss.x)-93)/logSpeed
    return eta > .5 ? ['', 'ПОЛЕНО!'] : ['ПРОБЕЛ', 'ПРЫГАЙ!']
  }
  if (prop?.kind === 'log') {
    const distance = (hero.x - prop.x)*prop.dir
    if (distance < -61) return
    return distance > 61 + logSpeed*.5 ? ['', 'ПОЛЕНО!'] : ['ПРОБЕЛ', 'ПРЫГАЙ!']
  }
  if (attack?.kind === 'spin') {
    if (Math.abs(hero.x-boss.x) >= spinReach) return
    return corner ? ['SHIFT', 'В ЦЕНТР!'] : ['A/D', 'ОТБЕГИ!']
  }
  if (prop?.kind === 'coal') {
    const dx = (hero.x - prop.x) * prop.dir
    if (dx < -49) return
    const eta = Math.max(0, prop.warning - prop.age) + dx / coalSpeed
    if (eta > .54) return ['', prop.dir > 0 ? 'УГОЛЬ СЛЕВА!' : 'УГОЛЬ СПРАВА!']
    return ['ПРОБЕЛ', 'УГОЛЬ!']
  }
  if (prop?.kind === 'bucket') {
    if (Math.abs(hero.x - prop.x) >= 74 || base(hero) !== prop.height) return
    return prop.age < prop.warning - .12 ? ['', 'ПАДАЕТ ВЕДРО!'] : ['ПРОБЕЛ', 'ПРЫГАЙ!']
  }
  if (attack?.kind === 'slam' && Math.abs(hero.x - attack.target) < 114) {
    if (attack.until > .54) return ['', 'УДАР СВЕРХУ!']
    return ['ПРОБЕЛ', corner ? 'В ЦЕНТР!' : 'ПРЫГАЙ!']
  }
  if (!attack && !prop && !hero.platform && timeForJump(hero, boss)) return ['ПРОБЕЛ', 'НАВЕРХ!']
  if (!attack && !prop && hero.platform && !hero.cooldown) return ['S+ПРОБЕЛ', 'ВНИЗ']
  if (corner) return hero.cooldown ? ['ПРОБЕЛ', 'В ЦЕНТР!'] : ['SHIFT', 'В ЦЕНТР!']
  if (!attack || (hero.x - boss.x) * boss.dir < 0) return
  const room = roomBehind(hero, boss)
  if (attack.kind === 'rush') {
    // Подсказка дальнего рывка сохраняется, пока дед летит в сторону игрока.
    if (Math.abs(hero.x - attack.from) > dashSpeed * dashDuration || hero.cooldown || !room) {
      if (attack.until > .54) return ['', 'ДЕД РАЗОГНАЛСЯ!']
      return ['ПРОБЕЛ', 'ПРЫГАЙ!']
    }
    return ['SHIFT', 'СКВОЗЬ ДЕДА!']
  }
  if (attack.kind === 'slam') return
  const canCross = Math.abs(hero.x - boss.x) < 175 && room
  return ['ПРОБЕЛ', canCross ? 'ЧЕРЕЗ ДЕДА!' : 'ПРЫГАЙ!']
}

function timeForJump(hero, boss) {
  return Math.abs(hero.x-boss.x) > 250 && Math.abs(hero.vx) < 10 && canJumpUp(hero.x)
}

function cue(c, f) {
  const tip = dodge(f)
  if (!tip) return
  const [key, text] = tip
  // Между счётчиком слева и портретом справа.
  const center = 464
  const width = key.length * 18 + 16
  const x = center - (width + text.length * 16) / 2
  if (key) {
    c.fillStyle = '#241425'
    c.fillRect(x - 4, 71, width + 8, 42)
    c.fillStyle = '#b3632d'
    c.fillRect(x, 75, width, 34)
    c.fillStyle = gold
    c.fillRect(x, 75, width, 29)
    c.fillStyle = '#241425'
    c.font = '16px "Press Start 2P", monospace'
    c.textAlign = 'center'
    c.fillText(key, x + width / 2, 98)
  }
  caption(c, text, key ? center + 8 + width / 2 : center, 99, key ? '#fff5d0' : gold, 16)
}

function chargeGauge(c, { charge, key }, time) {
  const full = charge >= 1
  caption(c, full ? 'ОТПУСТИ ' + key + '!' : 'КОВШ ' + Math.floor(charge * 100) + '%', 464, 141, full ? mint : gold, 16)
  c.fillStyle = '#221020'
  c.fillRect(379, 147, 170, 24)
  for (let i = 0; i < 10; i++) {
    const x = 385 + i * 16
    const w = Math.ceil(14 * inRange(charge * 10 - i, 0, 1))
    c.fillStyle = '#553146'
    c.fillRect(x, 153, 14, 12)
    c.fillStyle = full ? mint : i < 6 ? gold : '#ff8448'
    c.fillRect(x, 153, w, 12)
    c.fillStyle = full && Math.floor(time * 12) % 10 === i ? '#fff' : '#fffbc66b'
    c.fillRect(x, 153, w, full ? 7 : 4)
  }
}

function heatPopup(c, { x, y, dir, amount, age, crit, kind }, view) {
  if (!amount) return
  const t = age / .55
  const size = (crit ? 23 : 17) + Math.round(5 * Math.max(0, 1 - t * 4))
  const label = '+' + Number(amount.toFixed(2)).toString().replace('.', ',') + '%'
  const cx = x * view.zoom + view.dx + dir * (53 + t * 43)
  const cy = Math.max(crit ? 212 : 179, y * view.zoom + view.dy - 114 - 51 * t * (2 - t))
  c.save()
  c.globalAlpha = Math.min(1, (1 - t) * 5)
  if (crit) caption(c, 'КРИТ!', cx, cy - size - 6, '#ff9352', 16)
  caption(c, label, cx, cy, kind === 'hurt' ? '#ff9053' : crit ? '#ffe758' : mint, size)
  c.restore()
}

// Камера слегка наезжает при сближении. Оба бойца остаются в кадре.
function camera(c, f) {
  const scale = 960 / arenaWidth
  const near = Math.max(0, 1 - Math.abs(f.hero.x - f.boss.x) / 550)
  const fx = f.fx.at(-1)
  const strength = fx?.crit ? 13 : fx?.kind === 'light' ? 4 : 9
  const shake = fx ? Math.max(0, 1 - fx.age / .22) ** 2 * strength : 0
  const zoom = 1.008 + .024 * near + shake * .003
  const cx = (f.hero.x + f.boss.x) / 2 * scale
  const focalX = (zoom - 1) * cx
  const dx = inRange(-focalX + shake * Math.cos((fx?.age ?? 0) * 116), (1-zoom)*960, 0)
  const dy = (1 - zoom) * 361 + shake * Math.sin(fx?.age * 152 || 0)
  c.translate(Math.round(dx), Math.round(dy))
  c.scale(zoom, zoom)
  // Двигаем уже нарисованный фон вместе с камерой.
  c.drawImage(c.canvas, 0, 0, 960, 480)
  drawAtmosphere(c, f)
  // Пол остаётся на месте. Бойцы, удары и опасные зоны меняют масштаб вместе.
  const offset = floor * (1 - scale)
  c.translate(0, offset)
  c.scale(scale, scale)
  return { zoom:zoom * scale, dx:Math.round(dx), dy:Math.round(dy) + zoom * offset }
}

function warning(c, x, half, progress) {
  c.fillStyle = '#ff59283e'
  c.fillRect(x - half, floor - 19, half * 2, 31)
  c.fillStyle = '#ff7435'
  for (let i = -half; i < half; i += 14) c.fillRect(x + i, floor + 6, 9, 4)
  c.fillStyle = '#ffe98e'
  c.fillRect(x - half, floor + 6, half * 2 * progress, 4)
}

// Знак загорается ещё во время первого удара и держится до конца второго замаха.
function secondStrike(c, boss, time) {
  c.save()
  c.translate(Math.round(boss.x), Math.round(Math.max(103, floor - boss.h - 205) + Math.sin(time*20)*3))
  const glow = Math.sin(time*22) > 0
  for (const x of [-15, 3]) {
    c.fillStyle = '#2c0f1d'
    c.fillRect(x-3,-20,20,40)
    c.fillStyle = '#ed3633'
    c.fillRect(x,-17,14,23)
    c.fillRect(x,9,13,9)
    c.fillStyle = glow ? '#fffbc9' : '#ffba35'
    c.fillRect(x+2,-17,10,14)
    c.fillRect(x+3,-3,8,7)
    c.fillRect(x+2,9,9,6)
  }
  c.restore()
}

function hazard(c, p, time) {
  const t = p.age - p.warning
  if (p.kind === 'bucket') {
    c.save()
    c.translate(0, -p.height)
    warning(c, p.x, 74, Math.min(1, p.age / (p.warning + Math.sqrt((276-p.height)/1350))))
    c.restore()
    c.fillStyle = '#ffb55b60'
    for (let i = 0; i < 16; i++) c.fillRect(p.x - 2, 90 + i * 20 + (time*125)%20, 4, 9)
    drawProp(c, p.kind, p.x, p.y, Math.sin(time * 17) * .27 + (t > 0 ? t * 9 : 0))
  } else if (p.kind === 'log') {
    rollingLog(c, p.x, p.y, p.dir, p.age, time)
  } else {
    const x = t < 0 ? (p.dir > 0 ? 69 : arenaWidth - 69) : p.x
    c.fillStyle = '#ff8b3c'
    for (let i = 0; i < 12; i++) c.fillRect(x - p.dir * (i * 5), p.y + 7 * Math.sin(time*30 + i), 8, 5)
    drawProp(c, 'coal', x, p.y, t * 10 * p.dir)
  }
}

function fighter(c, actor, boss, time, heat, hat, action, attack) {
  const { x, h, dir, hurt, motion } = actor
  // К моменту контакта веник уже проходит дугу, а не прыгает из замаха.
  const remaining = boss ? attack?.until : action && !action.charging ? action.windup-action.age : 0
  const release = remaining > 0 ? Math.max(0, 1-remaining/(boss ? .1 : .05)) : 0
  const swing = actor.swing + (1-actor.swing)*release*release
  const heavy = action?.kind === 'heavy'
  const dash = actor.dash > 0
  const scale = boss ? 1.22 : 1.02
  const opts = {
    ...motion, boss, time, heat, hat, flip:motion.facing < 0, scale, swing, hurt, lift:h-base(actor),
    aim:dir*motion.facing, dash:actor.dash,
    gear: heavy ? 'heavy' : 'broom',
    angle: action?.charging ? -1.02 + swing*.68 : -1.18 + swing*1.25,
  }
  if (boss) {
    const kind = attack?.kind ?? (actor.strike > 0 && actor.strikeKind)
    if (kind === 'log' || kind === 'spin') opts.gear = 'empty'
    if (kind === 'steam') opts.gear = 'ladle'
    if (specials.includes(kind)) opts.charge = Math.max(0, -swing)
  }
  if (airborne(actor)) {
    c.fillStyle = '#231323ba'
    c.beginPath()
    c.ellipse(x, floor-base(actor), 44 - h * .11, 6, 0, 0, 2*Math.PI)
    c.fill()
  }
  c.save()
  c.translate(x, floor - h)
  const rush = attack?.kind === 'rush' && attack.until < attack.windup * .38 && Math.abs(attack.to - attack.from) > 70
  if (dash || rush) {
    const behind = rush ? -dir : -Math.sign(actor.vx)
    const progress = rush ? 1 - attack.until / (attack.windup * .38) : 1 - actor.dash / dashDuration
    for (let i = 0; i < 8; i++) {
      const t = (progress + i * .39) % 1
      c.fillStyle = i % 2 ? (rush ? '#ff7546bf' : '#6bf4cd82') : '#fff8cdad'
      c.fillRect(behind * (24 + 100 * t), -12 - i * 13, behind * (58 - 46 * t), i % 3 + 2)
    }
  }
  const tip = drawBather(c, 0, 0, opts)
  if (heavy && action.charging) {
    c.fillStyle = action.charge >= 1 ? mint : gold
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + time * 2
      const radius = 45 - 25 * ((time * 2 + i * .37) % 1)
      c.fillRect(tip.x + Math.cos(angle) * radius, tip.y + Math.sin(angle) * radius, 4, 4)
    }
  }
  c.restore()
  // След остаётся в точке взмаха, даже если боец уже развернулся или отскочил.
  if (actor.swing <= 0 || (boss && specials.includes(actor.strikeKind))) motion.trace = null
  else {
    const kind = boss ? actor.strikeKind : action.kind
    motion.trace ??= { x:x+tip.x, y:floor-h+tip.y, dir }
    drawSwing(c, motion.trace, kind, 1 - actor.swing, action?.charge)
  }
}

export function drawDuel(ctx, f, hat, heat = {}) {
  const { hero, boss, action, attack, time } = f
  ctx.save()
  const view = camera(ctx, f)
  drawPlatforms(ctx, f, floor)
  ctx.fillStyle = '#ff784544'
  ctx.fillRect(0, 396, 186, 24)
  if (hero.x < 186 && !hero.h) caption(ctx, 'ЖАР!', hero.x, 245, '#ff8040')
  if (attack) {
    ctx.save()
    if (attack.kind !== 'steam' && boss.platform) {
      const { left, right, h } = boss.platform
      ctx.translate(0, -h)
      ctx.beginPath()
      ctx.rect(left, floor-22, right-left, 38)
      ctx.clip()
    }
    const t = 1 - attack.until / attack.windup
    if (attack.kind === 'steam') {
      for (const x of steamVents(attack.target)) warning(ctx, x, steamRadius, t)
    } else if (attack.kind === 'spin') warning(ctx, boss.x, spinReach, t)
    else if (attack.kind === 'log') warning(ctx, boss.x + boss.dir * 91, 91, t)
    else if (attack.kind === 'slam') warning(ctx, attack.target, 114, t)
    else {
      const half = attack.kind === 'swat' ? 90 : 119
      const origin = attack.kind === 'rush' ? attack.to : boss.x
      warning(ctx, origin + boss.dir * half, half, t)
    }
    ctx.restore()
  }
  for (const d of f.dust) {
    const t = d.age / .26
    for (let i = 0; i < 6; i++) {
      const size = (1-t) * (6 + i)
      const height = t * (2-t) * (4 + (i*7)%23)
      ctx.fillStyle = i % 2 ? '#fcd49a83' : '#ffecc15e'
      ctx.fillRect(d.x + d.dir * (12 + i * 13 * t), floor - d.h - height, size * 1.6, size)
    }
  }
  drawSpecial(ctx, f, floor)
  fighter(ctx, boss, true, time, heat.boss, null, null, attack)
  fighter(ctx, hero, false, time, heat.player, hat, action)
  if (hero.cooldown > 0 && hero.dash <= 0) {
    ctx.fillStyle = '#201124'
    ctx.fillRect(hero.x - 26, floor - base(hero) + 10, 52, 8)
    ctx.fillStyle = mint
    ctx.fillRect(hero.x - 24, floor - base(hero) + 12, 48 * (1 - hero.cooldown / .51), 4)
  }
  if (f.prop) hazard(ctx, f.prop, time)
  for (const event of f.fx) drawImpact(ctx, event)
  if (f.followUp || attack?.followUp) secondStrike(ctx, boss, time)
  ctx.restore()
  drawForeground(ctx, f)
  for (const event of f.fx) heatPopup(ctx, event, view)
  const last = f.fx.at(-1)
  ctx.save()
  if (!attack && last?.kind === 'parry') caption(ctx, 'ОТБИТО!', 480, 103, mint, 22)
  else cue(ctx, f)
  if (action?.charging) chargeGauge(ctx, action, time)
  ctx.restore()
}
