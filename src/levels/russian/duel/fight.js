import { airborne, arenaWidth, base, canJumpUp, chase, contains, land, onDeck } from './platforms.js'

// Время в секундах, высота h отсчитывается от пола вверх.
const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
// Размеры и расстояния первой полки до проекции на экран.
export { arenaWidth }
// Сохраняем скорость на экране при отдалении камеры.
const pace = arenaWidth / 1152
export const coalSpeed = 830 * pace
export const logSpeed = 665 * pace
export const spinReach = 205
export const steamRadius = 68
export const specials = ['log', 'steam', 'spin']
export const dashDuration = .22
export const dashSpeed = 1160 * pace
export const nearWall = x => x < 180 || x > arenaWidth - 180
export const roomBehind = (hero, boss) => hero.x < boss.x ? boss.x < arenaWidth - 145 : boss.x > 145
const heroX = x => clamp(x, 48, arenaWidth - 48)
const bossX = x => clamp(x, 68, arenaWidth - 68)
const towardCenter = x => Math.sign(arenaWidth / 2 - x)

const attacks = {
  light: { windup: 0.074, duration: 0.41, reach: 168, power: 0.36 },
  heavy: { windup: 0.21, duration: 0.78, reach: 201, power: 0.73 },
  air:   { windup: 0.09, duration: 0.63, reach: 186, power: 0.66 },
}
const bossPower = {
  swat:1.12, sweep:1.34, rush:1.53, slam:1.85, bucket:1.70, coal:1.28,
  log:1.45, steam:1.45, spin:1.34,
}
const windups = { sweep:.63, rush:.71, slam:.87, swat:.43, log:.68, steam:.88, spin:.74 }

export function steamVents(target) {
  return [target - 264, target, target + 264].filter(x => x >= 0 && x <= arenaWidth)
}

export function createDuel(random = Math.random) {
  const hero = { x: 334 * pace, h: 0, vy: 0, vx: 0, axis: 0, dir: 1, hurt: 0, dash: 0, cooldown: 0, swing: 0 }
  const boss = { x: 822 * pace, h: 0, dir: -1, walk: 0, hurt: 0, swing: 0, strike: 0 }
  const f = {
    hero, boss, time: 0, fx: [], freeze: 0,
    action: null, attack: null, followUp: false, prop: null, dust: [],
  }
  let nextMove = .8, nextProp = 3 + random() * 2, prevMove = ''
  let ordinary = 0
  const remaining = []
  let tap = 0, tapWindow = 0, jumpBuffer = 0, strongBuffer = 0, lightBuffer = 0
  let retreat = 0, hurtGuard = 0, airUsed = false, vault = 0
  let dashBuffer = 0, dropping = false, reaction
  const gap = () => Math.abs(hero.x - boss.x)
  const face = () => Math.sign(hero.x - boss.x) || -1

  function burst(kind, x, y, dir, damage) {
    f.fx.push({ kind, x, y, dir, age: 0, ...damage })
    f.freeze = damage?.crit ? .105 : kind === 'light' ? .042 : kind === 'hurt' ? .065 : .084
  }

  function roll(hit, target, kind, power) {
    const crit = random() < (target === 'boss' ? .10 : .05)
    const amount = power * (.8 + .4 * random()) * (crit ? 2 : 1)
    hit(target, amount, { kind, crit })
    return { amount, crit }
  }

  function damagePlayer(hit, kind, dir) {
    if (hero.dash > 0 || hurtGuard > 0) return
    const damage = roll(hit, 'player', kind, bossPower[kind])
    hero.vx = dir * 365
    hero.hurt = 0.21
    hurtGuard = 0.45
    burst('hurt', hero.x, 337 - hero.h, dir, damage)
  }

  function damageBoss(hit, kind, power) {
    const damage = roll(hit, 'boss', kind, power)
    boss.hurt = kind === 'light' ? 0.17 : 0.28
    const dir = -face()
    burst(kind, boss.x - dir * 37, 333 - boss.h, dir, damage)
    boss.x = onDeck(boss, bossX(boss.x + dir * (kind === 'light' ? 9 : 31)))
  }

  // Запоминаем и быстрые нажатия во время короткого стоп-кадра при попадании.
  function readDirection(input) {
    const left = input.down('KeyA') || input.down('ArrowLeft')
    const right = input.down('KeyD') || input.down('ArrowRight')
    const pressed = input.pressed('KeyA') || input.pressed('ArrowLeft') ? -1
      : input.pressed('KeyD') || input.pressed('ArrowRight') ? 1 : 0
    // При перекате пальцев с A на D последнее нажатие сразу берёт управление.
    hero.axis = left && right ? pressed || hero.axis : Number(right) - Number(left)
    const shift = input.pressed('ShiftLeft') || input.pressed('ShiftRight')
    const doubleTap = pressed && tap === pressed && tapWindow > 0
    if ((shift || doubleTap) && hero.cooldown <= 0) {
      const edge = nearWall(hero.x)
      const room = roomBehind(hero, boss)
      const auto = edge || !room ? towardCenter(hero.x) : -face()
      dashBuffer = hero.axis || pressed || auto || hero.dir
      tap = 0
    } else if (pressed) {
      tap = pressed
      tapWindow = 0.24
    }
  }

  function move(dt, axis, down) {
    if (dashBuffer) {
      hero.dash = dashDuration
      hero.vx = dashSpeed * dashBuffer
      vault = 0
      hero.cooldown = .73
      reaction = 'dash'
      dashBuffer = 0
    } else if (hero.dash > 0) {
      hero.dash = Math.max(0, hero.dash - dt)
      if (!hero.dash) hero.vx *= .4
    }
    if (!down) dropping = false
    if (hero.platform && down && jumpBuffer > 0 && hero.dash <= 0) {
      // S + пробел пропускает доску вниз и не выпускает ковш при отпускании S.
      jumpBuffer = strongBuffer = 0
      dropping = true
      hero.platform = null
      hero.h -= 1
      hero.vy = -190
      if (f.action?.charging) { f.action = null; hero.swing = 0 }
    }
    if (!airborne(hero) && jumpBuffer > 0 && hero.dash <= 0) {
      jumpBuffer = 0
      const onPlatform = !!hero.platform
      hero.platform = null
      hero.vy = onPlatform ? 640 : 800
      const edge = nearWall(hero.x)
      const close = gap() < 175 && Math.abs(hero.h - boss.h) < 88
      const room = roomBehind(hero, boss)
      const underPlank = !onPlatform && canJumpUp(hero.x)
      // У стены достаточно одного прыжка. В середине можно самому выбрать сторону.
      if (edge && !underPlank) vault = towardCenter(hero.x)
      else if (close && !axis && !underPlank) vault = room ? -face() : face()
      else if (close && axis === -face() && room) vault = axis
      if (vault) hero.vx = vault * 600 * pace
      hurtGuard = Math.max(hurtGuard, .15)
    }
    if (hero.vy < 0) vault = 0
    if (hero.dash <= 0 && !vault && hero.hurt < 0.12) {
      const speed = (f.action?.kind === 'heavy' ? 260 : 570) * pace
      // Разворот с опорой на другую ногу. Отбрасывание от удара сохраняем.
      if (axis * hero.vx < 0 && hero.hurt <= 0) hero.vx = axis * Math.min(speed, Math.abs(hero.vx)) * .55
      const step = dt * pace * (axis || hero.hurt > 0 ? 5600 : 14000)
      hero.vx += clamp(axis * speed - hero.vx, -step, step)
    }
    hero.x = heroX(hero.x + hero.vx * dt)
    const height = hero.h
    hero.h += hero.vy * dt - 975 * dt * dt
    hero.vy -= 1950 * dt
    land(hero, height)
    if (!airborne(hero)) airUsed = false
  }

  // След остаётся под ногой при толчке и приземлении, у стены он гаснет.
  function footprints(actor, oldX, oldHeight, dt) {
    if (airborne(actor)) return
    const dx = actor.x - oldX
    const stride = actor === boss ? .12 : .085
    if (oldHeight <= actor.h && (Math.abs(dx) <= 215 * dt || f.dust.some(d => d.actor === actor && d.age < stride))) return
    f.dust.push({ actor, x:actor.x, h:actor.h, age:0, dir:-Math.sign(dx) || -actor.dir })
  }

  function strike(dt, input, hit) {
    if (!f.action && hero.hurt < 0.1 && hero.dash <= 0) {
      const heavy = (strongBuffer > 0 || input.down('KeyS') || input.down('ArrowDown')) && !airborne(hero) && !dropping
      if (heavy || ((input.down('MouseLeft') || lightBuffer > 0) && !airUsed)) {
        const kind = heavy ? 'heavy' : airborne(hero) ? 'air' : 'light'
        f.action = { kind, age: 0, ...attacks[kind] }
        if (kind === 'air') airUsed = true
        if (heavy) {
          strongBuffer = 0
          f.action.charging = true
          f.action.charge = 0
        }
        lightBuffer = 0
      }
    }
    const a = f.action
    if (!a) return
    if (a.charging) {
      if (input.down('KeyS') || input.down('ArrowDown')) {
        a.key = input.down('KeyS') ? 'S' : '↓'
        if (a.charge < 1) {
          a.charge = Math.min(1, a.charge + dt / .85)
          if (a.charge === 1) reaction = 'charge'
        }
        hero.swing = -.24 - .57 * a.charge
        return
      }
      a.charging = false
      a.power += a.charge * 1.28
      a.reach += a.charge * 41
      // Чем больше замаха уже сделано, тем скорее сработает удар при отпускании.
      a.age = a.windup * a.charge * .84
    }
    a.age += dt
    hero.swing = a.age < a.windup ? -0.48 * a.age / a.windup
      : Math.max(0, 1 - (a.age - a.windup) / 0.27)
    if (!a.used && a.age >= a.windup) {
      a.used = true
      const prop = f.prop
      const parry = a.kind === 'heavy' && prop && prop.age >= prop.warning
        && Math.abs(prop.x - hero.x) < 127 && Math.abs(prop.y - (325 - hero.h)) < 109
      if (parry) {
        f.prop = null
        damageBoss(hit, 'parry', a.power * 1.5)
        burst('parry', prop.x, prop.y, hero.dir)
      } else if (gap() <= a.reach && Math.abs(hero.h - boss.h) < (a.kind === 'light' ? 105 : 170)) {
        const counter = a.kind === 'heavy' && f.attack && f.attack.until > 0 && f.attack.until < 0.2
        if (counter) { f.attack = null; boss.h = base(boss); nextMove = 0.85 }
        damageBoss(hit, counter ? 'parry' : a.kind, counter ? a.power * 1.5 : a.power)
      }
    }
    if (a.age >= a.duration) { f.action = null; hero.swing = 0 }
  }

  function throwProp() {
    const bucket = random() < 0.5
    const dir = hero.x > arenaWidth / 2 ? 1 : -1
    f.prop = {
      kind: bucket ? 'bucket' : 'coal', warning: bucket ? 0.59 : 0.47, age: 0,
      x: bucket ? hero.x : dir > 0 ? 12 : arenaWidth - 12, y: bucket ? 114 : 389, dir,
      height: base(hero),
    }
    nextProp = 3.1 + random() * 3.2
    nextMove = bucket ? 1.15 : 1.66
  }

  function flight(dt, hit) {
    const p = f.prop
    if (!p) return
    p.age += dt
    const t = p.age - p.warning
    if (t < 0) return
    if (p.kind === 'bucket') {
      p.y = 114 + t * t * 1350
      const height = p.height ?? 0
      if (p.y < 390-height) return
      burst('hurt', p.x, 395-height, p.dir)
      if (Math.abs(hero.x - p.x) < 74 && Math.abs(hero.h-height) < 51) damagePlayer(hit, p.kind, p.dir)
    } else {
      const log = p.kind === 'log'
      p.x += dt * (log ? logSpeed : coalSpeed) * p.dir
      if (Math.abs(hero.x - p.x) < (log ? 61 : 49) && hero.h < (log ? 68 : 46)) damagePlayer(hit, p.kind, p.dir)
      else if (p.x > -40 && p.x < arenaWidth + 40) return
    }
    f.prop = null
  }

  function prepareAttack() {
    // После первого взмаха дед заново выбирает сторону. На замахе цель уже зафиксирована.
    const distance = gap()
    const followUp = f.followUp
    f.followUp = false
    // Новые приёмы идут вразнобой, но каждый успевает появиться за дуэль.
    if (!remaining.length) remaining.push(...specials)
    const available = remaining.filter(kind => (kind !== 'spin' || distance <= spinReach) && (kind !== 'log' || !boss.platform))
    let kind
    if (!followUp && ordinary >= 2 && available.length) {
      kind = available[Math.floor(random() * available.length)]
      remaining.splice(remaining.indexOf(kind), 1)
      ordinary = 0
    } else {
      const options = distance > 238 ? ['slam','rush'] : ['sweep','rush','slam','swat']
      const choices = options.filter(kind => kind !== prevMove)
      kind = choices[Math.floor(random() * choices.length)]
      ordinary++
    }
    const windup = followUp ? Math.max(.43, windups[kind] - .15) + random() * .1
      : windups[kind] + random() * .18
    const lunge = kind === 'rush' ? Math.min(390, Math.max(0, distance - 91)) : 0
    f.attack = {
      kind, followUp, windup, until:windup, target:hero.x,
      from:boss.x, to:onDeck(boss, boss.x + boss.dir * lunge),
    }
    prevMove = kind
  }

  function resolveAttack(a, dir, hit) {
    if (a.kind === 'log') {
      f.prop = { kind:'log', age:0, warning:0, x:boss.x + dir*32, y:376, dir }
      return
    }
    let connects
    if (a.kind === 'steam') {
      connects = steamVents(a.target).some(x => Math.abs(hero.x-x) < steamRadius)
    } else if (a.kind === 'spin') {
      connects = gap() < spinReach && Math.abs(hero.h - boss.h) < 115
    } else if (a.kind === 'slam') {
      connects = Math.abs(hero.x - a.target) < 114 && Math.abs(hero.h - boss.h) < 58
      if (!connects) burst('heavy', a.target, 407-boss.h, dir)
    } else {
      connects = (hero.x - boss.x) * dir > 0 && gap() < (a.kind === 'swat' ? 180 : 238)
        && Math.abs(hero.h - boss.h) < (a.kind === 'sweep' ? 52 : 103)
    }
    if (connects) damagePlayer(hit, a.kind, a.kind === 'spin' ? face() : dir)
    else if (hero.h || hero.dash > 0) reaction = 'dodge'
  }

  function opponent(dt, hit) {
    const start = boss.x
    boss.swing = 0
    if (!f.attack) {
      boss.dir = face()
      if (!f.followUp && !f.prop && boss.strike <= 0 && chase(boss, hero, dt)) {
        nextMove = Math.max(nextMove, .16)
        return
      }
      const stride = gap() > 126 ? 310 : 0
      const speed = (retreat > 0 ? -340 : stride) * pace
      boss.x = onDeck(boss, bossX(boss.x + boss.dir * speed * dt))
      nextMove -= dt
      if (nextMove <= 0 && !f.prop) {
        if (!f.followUp && nextProp <= 0) return throwProp()
        prepareAttack()
      }
    } else {
      const a = f.attack
      a.until -= dt
      const t = 1 - Math.max(0, a.until / a.windup)
      const dir = boss.dir
      boss.swing = -0.56 * t
      if (a.kind === 'slam') {
        boss.h = base(boss) + (boss.platform ? 76 : 160) * Math.sin(Math.PI * t)
        boss.x = onDeck(boss, bossX(a.from + (a.target - dir * 90 - a.from) * t))
      } else if (a.kind === 'rush') {
        boss.x = a.from + (a.to - a.from) * Math.max(0, (t - .62) / .38)
      }
      if (a.until <= 0) {
        boss.h = base(boss)
        resolveAttack(a, dir, hit)
        boss.strike = 0.26
        boss.strikeKind = a.kind
        boss.strikeTarget = a.target
        f.attack = null
        // Не продолжаем двойку третьим ударом и не накладываем её на бросок.
        f.followUp = !specials.includes(a.kind) && !a.followUp && nextProp > .3 && random() < .4
        nextMove = f.followUp ? .28 : .48 + random() * .44
        retreat = !f.followUp && random() < .45 ? .18 + random() * .16 : 0
      }
    }
    if (boss.strike > 0) {
      boss.swing = boss.strike / .26
      boss.strike -= dt
    }
    boss.walk = Number(Math.abs(start - boss.x) > 0.5 && !airborne(boss))
  }

  function update(dt, input, hit) {
    reaction = undefined
    readDirection(input)
    for (const event of [...f.fx, ...f.dust]) event.age += dt
    f.fx = f.fx.filter(e => e.age < 0.55)
    f.dust = f.dust.filter(e => e.age < 0.26)
    if (input.pressed('Space') || input.pressed('KeyW') || input.pressed('ArrowUp')) jumpBuffer = 0.15
    if (input.pressed('KeyS') || input.pressed('ArrowDown')) strongBuffer = 0.22
    if (input.pressed('MouseLeft')) lightBuffer = 0.14
    if (f.freeze > 0) {
      const paused = Math.min(f.freeze, dt)
      f.freeze -= paused
      dt -= paused
      if (!dt) return
    }
    f.time += dt
    jumpBuffer -= dt
    strongBuffer -= dt
    lightBuffer -= dt
    tapWindow -= dt
    hero.cooldown = Math.max(0, hero.cooldown - dt)
    hero.hurt -= dt
    boss.hurt -= dt
    retreat -= dt
    nextProp -= dt
    hurtGuard -= dt
    const hx = hero.x, hh = hero.h, bx = boss.x, bh = boss.h
    move(dt, hero.axis, input.down('KeyS') || input.down('ArrowDown'))
    opponent(dt, hit)
    // Можно перепрыгнуть соперника и ударить с другой стороны.
    if (hero.dash <= 0 && !vault && !boss.leap && Math.abs(hero.h - boss.h) < 88 && gap() < 89) {
      const dir = face()
      hero.x = heroX(boss.x + 89 * dir)
      boss.x = onDeck(boss, hero.x - 89 * dir)
      if (hero.platform && !contains(hero.platform, hero.x)) hero.platform = null
    }
    hero.dir = -face()
    footprints(hero, hx, hh, dt)
    footprints(boss, bx, bh, dt)
    if (hero.x < 186 && !hero.h) hit('player', .16 * dt)
    strike(dt, input, hit)
    flight(dt, hit)
    return reaction
  }

  return { state: f, update }
}
