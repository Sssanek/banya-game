// Время в секундах, высота h отсчитывается от пола вверх.
const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
const attacks = {
  light: { windup: 0.074, duration: 0.41, reach: 168, power: 0.36 },
  heavy: { windup: 0.21, duration: 0.78, reach: 201, power: 0.73 },
  air:   { windup: 0.09, duration: 0.63, reach: 186, power: 0.66 },
}
const bossPower = { swat: .89, sweep: 1.07, rush: 1.22, slam: 1.48, bucket: 1.36, coal: 1.02 }

export function createDuel(random = Math.random) {
  const hero = { x: 278, h: 0, vy: 0, vx: 0, dir: 1, hurt: 0, dash: 0, cooldown: 0, swing: 0 }
  const boss = { x: 685, h: 0, dir: -1, walk: 0, hurt: 0, swing: 0, strike: 0 }
  const f = {
    hero, boss, time: 0, fx: [], freeze: 0,
    action: null, attack: null, prop: null, dust: [],
  }
  let nextMove = 0.84, nextProp = 3 + random() * 2, prevMove = ''
  let tap = 0, tapWindow = 0, jumpBuffer = 0, strongBuffer = 0, lightBuffer = 0
  let retreat = 0, hurtGuard = 0, airUsed = false, vault = 0
  let dashBuffer = 0, reaction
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
    boss.x = clamp(boss.x + dir * (kind === 'light' ? 9 : 31), 68, 892)
  }

  // Запоминаем и быстрые нажатия во время короткого стоп-кадра при попадании.
  function readDash(input, axis) {
    const pressed = input.pressed('KeyA') || input.pressed('ArrowLeft') ? -1
      : input.pressed('KeyD') || input.pressed('ArrowRight') ? 1 : 0
    const shift = input.pressed('ShiftLeft') || input.pressed('ShiftRight')
    const doubleTap = pressed && tap === pressed && tapWindow > 0
    if ((shift || doubleTap) && hero.cooldown <= 0) {
      const edge = hero.x < 180 || hero.x > 780
      const room = face() < 0 ? boss.x < 815 : boss.x > 145
      const auto = edge || !room ? Math.sign(480 - hero.x) : -face()
      dashBuffer = axis || pressed || auto || hero.dir
      tap = 0
    } else if (pressed) {
      tap = pressed
      tapWindow = 0.24
    }
  }

  function move(dt, axis) {
    if (dashBuffer) {
      hero.dash = .22
      hero.vx = 940 * dashBuffer
      vault = 0
      hero.cooldown = .73
      reaction = 'dash'
      dashBuffer = 0
    } else if (hero.dash > 0) {
      hero.dash = Math.max(0, hero.dash - dt)
      if (!hero.dash) hero.vx *= .4
    }
    if (!hero.h && jumpBuffer > 0 && hero.dash <= 0) {
      jumpBuffer = 0
      hero.vy = 800
      const edge = hero.x < 180 || hero.x > 780
      const close = gap() < 175
      const room = face() < 0 ? boss.x < 815 : boss.x > 145
      // У стены достаточно одного прыжка. В середине можно самому выбрать сторону.
      if (edge) vault = Math.sign(480 - hero.x)
      else if (close && !axis) vault = room ? -face() : face()
      else if (close && axis === -face() && room) vault = axis
      if (vault) hero.vx = vault * 475
      hurtGuard = Math.max(hurtGuard, .15)
    }
    if (hero.vy < 0) vault = 0
    if (hero.dash <= 0 && !vault && hero.hurt < 0.12) {
      const speed = f.action?.kind === 'heavy' ? 187 : 404
      hero.vx += clamp(axis * speed - hero.vx, -dt * 3300, dt * 3300)
    }
    const oldHeight = hero.h
    hero.h = Math.max(0, hero.h + hero.vy * dt - 975 * dt * dt)
    hero.vy = hero.h ? hero.vy - 1950 * dt : 0
    if (!hero.h) airUsed = false
    hero.x = clamp(hero.x + hero.vx * dt, 48, 912)
    if ((oldHeight && !hero.h) || (!hero.h && Math.abs(hero.vx) > 215 && !f.dust.some(d => d.age < 0.06))) {
      f.dust.push({ x: hero.x, age: 0, dir: -Math.sign(hero.vx) })
    }
    hero.dir = -face()
  }

  function strike(dt, input, hit) {
    if (!f.action && hero.hurt < 0.1 && hero.dash <= 0) {
      const heavy = (strongBuffer > 0 || input.down('KeyS') || input.down('ArrowDown')) && !hero.h
      if (heavy || ((input.down('Space') || lightBuffer > 0) && !airUsed)) {
        const kind = heavy ? 'heavy' : hero.h ? 'air' : 'light'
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
        && Math.abs(prop.x - hero.x) < 127 && prop.y > 216
      if (parry) {
        f.prop = null
        damageBoss(hit, 'parry', a.power * 1.5)
        burst('parry', prop.x, prop.y, hero.dir)
      } else if (gap() <= a.reach && Math.abs(hero.h - boss.h) < (a.kind === 'light' ? 105 : 170)) {
        const counter = a.kind === 'heavy' && f.attack && f.attack.until > 0 && f.attack.until < 0.2
        if (counter) { f.attack = null; boss.h = 0; nextMove = 0.85 }
        damageBoss(hit, counter ? 'parry' : a.kind, counter ? a.power * 1.5 : a.power)
      }
    }
    if (a.age >= a.duration) { f.action = null; hero.swing = 0 }
  }

  function throwProp() {
    const bucket = random() < 0.5
    const dir = hero.x > 480 ? 1 : -1
    f.prop = {
      kind: bucket ? 'bucket' : 'coal', warning: bucket ? 0.59 : 0.47, age: 0,
      x: bucket ? hero.x : dir > 0 ? 12 : 948, y: bucket ? 114 : 389, dir,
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
      if (p.y < 390) return
      burst('hurt', p.x, 395, p.dir)
      if (Math.abs(hero.x - p.x) < 74 && hero.h < 51) damagePlayer(hit, p.kind, p.dir)
    } else {
      p.x += dt * 690 * p.dir
      if (Math.abs(hero.x - p.x) < 49 && hero.h < 46) damagePlayer(hit, p.kind, p.dir)
      else if (p.x > -24 && p.x < 984) return
    }
    f.prop = null
  }

  function opponent(dt, hit) {
    const start = boss.x
    boss.swing = 0
    if (!f.attack) {
      boss.dir = face()
      const stride = gap() > 126 ? 205 : 0
      const speed = retreat > 0 ? -230 : stride
      boss.x = clamp(boss.x + boss.dir * speed * dt, 68, 892)
      nextMove -= dt
      if (nextMove <= 0 && !f.prop) {
        if (nextProp <= 0) return throwProp()
        const options = (gap() > 280 ? ['slam','rush'] : ['sweep','rush','slam','swat'])
          .filter(name => name !== prevMove)
        const kind = options[Math.floor(random() * options.length)]
        const windup = { sweep: .63, rush: .71, slam: .87, swat: .43 }[kind] + random() * .18
        f.attack = { kind, windup, until: windup, from: boss.x, target: hero.x }
        prevMove = kind
      }
    } else {
      const a = f.attack
      a.until -= dt
      const t = 1 - Math.max(0, a.until / a.windup)
      const dir = boss.dir
      boss.swing = -0.56 * t
      if (a.kind === 'slam') {
        boss.h = 160 * Math.sin(Math.PI * t)
        boss.x = clamp(a.from + (a.target - dir * 90 - a.from) * t, 68, 892)
      } else if (a.kind === 'rush') {
        const distance = Math.min(230, Math.max(0, Math.abs(a.from - a.target) - 91))
        boss.x = a.from + dir * distance * Math.max(0, (t - 0.68) / 0.32)
      }
      if (a.until <= 0) {
        boss.h = 0
        const connects = a.kind === 'slam'
          ? Math.abs(hero.x - a.target) < 114 && hero.h < 58
          : (hero.x - boss.x) * dir > 0 && gap() < (a.kind === 'swat' ? 180 : 238)
            && hero.h < (a.kind === 'sweep' ? 52 : 103)
        if (connects) damagePlayer(hit, a.kind, dir)
        else if (hero.h || hero.dash > 0) reaction = 'dodge'
        if (a.kind === 'slam' && !connects) burst('heavy', a.target, 407, dir)
        boss.strike = 0.26
        f.attack = null
        nextMove = 0.63 + random() * 0.56
        retreat = random() < .45 ? .21 + random() * .21 : 0
      }
    }
    if (boss.strike > 0) {
      boss.swing = boss.strike / .26
      boss.strike -= dt
    }
    boss.walk = Number(Math.abs(start - boss.x) > 0.5 && !boss.h)
  }

  function update(dt, input, hit) {
    reaction = undefined
    const left = input.down('KeyA') || input.down('ArrowLeft')
    const right = input.down('KeyD') || input.down('ArrowRight')
    const axis = Number(right) - Number(left)
    readDash(input, axis)
    for (const event of [...f.fx, ...f.dust]) event.age += dt
    f.fx = f.fx.filter(e => e.age < 0.55)
    f.dust = f.dust.filter(e => e.age < 0.26)
    if (input.pressed('KeyW') || input.pressed('ArrowUp')) jumpBuffer = 0.15
    if (input.pressed('KeyS') || input.pressed('ArrowDown')) strongBuffer = 0.22
    if (input.pressed('Space')) lightBuffer = 0.14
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
    move(dt, axis)
    opponent(dt, hit)
    // Можно перепрыгнуть соперника и ударить с другой стороны.
    if (hero.dash <= 0 && !vault && Math.abs(hero.h - boss.h) < 88 && gap() < 89) {
      const dir = face()
      hero.x = clamp(boss.x + 89 * dir, 48, 912)
      boss.x = hero.x - 89 * dir
    }
    hero.dir = -face()
    if (hero.x < 186 && !hero.h) hit('player', .16 * dt)
    strike(dt, input, hit)
    flight(dt, hit)
    return reaction
  }

  return { state: f, update }
}
