import { sfx } from '../../../sound.js'

const beat = 60 / 140
const moves = {
  slam:    { windup: 1.28, active: .21, damage: 4.6 },
  wave:    { windup: 1.32, active: .15, damage: 4 },
  furnace: { windup: 1.34, active: .25, damage: 5 },
  sweep:   { windup: .83, active: .72, damage: 4.8 },
}

export const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
export const sweepX = a => 480 + a.dir * 1160 * ((a.age - a.windup) / a.active - .5)
export const inZone = (a, x) => Math.abs(a.x - x) <= a.radius
// Ширина головы около 260. Бьём по корпусу с запасом до внутреннего края плеч.
export const reach = 200
export const inReach = x => Math.abs(x - 480) <= reach
export const contactTime = .1

function plan(kind, x, rage, random) {
  const side = x < 480 ? 1 : -1
  const move = moves[kind]
  const windup = move.windup - (rage ? .18 : 0)
  const a = {
    kind, age: 0, windup, active: move.active, damage: move.damage, dir: -side,
    open: windup + move.active, duration: (rage ? 5 : 6) * beat,
  }
  // Прицел фиксируется при замахе. Из любого угла хватит одного рывка.
  if (kind === 'slam') {
    a.x = x
    a.radius = rage ? 164 : 138
  }
  if (kind === 'furnace') {
    const dir = x > 340 && x < 620 && random() < .5 ? -side : side
    a.x = x + dir * 200
    a.radius = rage ? 79 : 100
  }
  return a
}

export function createFinale(random = Math.random) {
  const hero = { x: 300, h: 0, vy: 0, walk: 0, hurt: 0, dash: 0, cooldown: 0, dir: 1 }
  const state = { hero, time: 0, rage: 0, round: 0, impacts: [], trail: [], strike: null }
  const deck = Object.keys(moves)
  let last, tap = 0, tapTime = 0, jump = 0, pressTime = 0, cooldown = 0
  let queued = false

  function next() {
    if (!deck.length) {
      deck.push(...Object.keys(moves))
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[deck[i], deck[j]] = [deck[j], deck[i]]
      }
      if (deck[0] === last) deck.reverse()
    }
    last = deck.shift()
    state.attack = plan(last, hero.x, state.round >= 8, random)
  }
  next()

  function move(dt, input) {
    const axis = (input.down('KeyD') || input.down('ArrowRight')) - (input.down('KeyA') || input.down('ArrowLeft'))
    const press = (input.pressed('KeyD') || input.pressed('ArrowRight')) - (input.pressed('KeyA') || input.pressed('ArrowLeft'))
    tapTime -= dt
    hero.cooldown = Math.max(0, hero.cooldown - dt)
    hero.hurt = Math.max(0, hero.hurt - dt)
    jump = input.pressed('Space') || input.pressed('KeyW') || input.pressed('ArrowUp') ? .12 : jump - dt
    const shift = input.pressed('ShiftLeft') || input.pressed('ShiftRight')
    const dash = !hero.cooldown && (shift || (press && tap === press && tapTime > 0))
    if (dash) {
      const a = state.attack
      const target = a.kind === 'furnace' ? a.x : 480
      const auto = a.kind === 'sweep' ? -a.dir : Math.sign(target - hero.x)
      hero.dir = axis || press || auto || -a.dir
      hero.dash = .2
      hero.cooldown = .73
      tap = 0
    } else if (press) {
      tap = press
      tapTime = .24
    }
    if (jump > 0 && !hero.h) {
      jump = 0
      hero.vy = 690
      sfx('move')
    }
    hero.h = Math.max(0, hero.h + hero.vy * dt - 900 * dt * dt)
    hero.vy = hero.h ? hero.vy - 1800 * dt : 0
    hero.walk = Math.abs(axis)
    if (hero.dash > 0 && (!state.trail.length || state.trail.at(-1).age >= .03)) {
      state.trail.push({ x: hero.x, h: hero.h, age: 0 })
    }
    const fast = Math.min(dt, hero.dash)
    hero.x = clamp(hero.x + fast * 1000 * hero.dir + (dt - fast) * 405 * axis, 52, 908)
    hero.dash -= fast
    return dash ? 'dash' : undefined
  }

  function dangerous(a) {
    if (hero.dash > 0) return false
    if (a.kind === 'slam') return inZone(a, hero.x)
    if (a.kind === 'furnace') return !inZone(a, hero.x)
    if (a.kind === 'wave') return hero.h < 54
    return hero.h < 96 && Math.abs(sweepX(a) - hero.x) < 83
  }

  function attackBoss(dt, input, hit) {
    const a = state.attack
    cooldown = Math.max(0, cooldown - dt)
    const clicked = input.pressed('MouseLeft')
    pressTime = clicked ? .11 : pressTime - dt
    // В фазе возврата запоминаем один взмах. Бонус за тайминг даёт только свежий клик.
    if (clicked && state.strike?.age >= contactTime) queued = true
    const manual = pressTime > 0
    if (!manual && !queued && !input.down('MouseLeft')) return
    const counter = a.ready && !a.answered
    // Новое нажатие в окне ответа перебивает откат обычного взмаха.
    if (cooldown && !(counter && manual)) return
    if (manual && !a.hit && a.age < a.open && a.open - a.age <= .1) return
    const dir = hero.x < 480 ? 1 : -1
    queued = false
    const swing = { x: hero.x + dir * 36, y: 356 - hero.h, dir, age: 0 }
    if (!inReach(hero.x)) {
      state.strike = { ...swing, miss: true }
      cooldown = .24
      pressTime = 0
      sfx('move')
      return
    }
    const crit = !!counter && manual && a.age - a.open <= .24
    const kind = counter ? 'parry' : 'light'
    const amount = !counter ? .18 : crit ? 1.95 : manual ? 1.46 : 1.05
    if (counter) a.answered = true
    cooldown = .56
    pressTime = 0
    state.strike = { ...swing, crit, kind }
    state.impacts.push({ x: 480, y: 194, age: 0, dir, kind, crit, amount })
    hit('boss', amount, { kind, crit })
  }

  function attackHero(dt, hit) {
    let a = state.attack
    a.age += dt
    if (a.age >= a.duration) {
      const extra = a.age - a.duration
      state.round++
      if (state.round === 8) sfx('smash')
      next()
      a = state.attack
      a.age = extra
    }
    if (state.round >= 8) state.rage = Math.min(1, state.rage + dt * 1.8)
    if (a.age < a.windup) return
    if (!a.released) {
      a.released = true
      sfx({ slam: 'smash', wave: 'smash', sweep: 'smash', furnace: 'steam' }[a.kind])
    }
    if (a.age < a.open) {
      if (!a.hit && dangerous(a)) {
        a.hit = true
        hero.hurt = .38
        state.impacts.push({ x: hero.x, y: 362 - hero.h, dir: a.dir, age: 0, kind: 'hurt', amount: a.damage })
        hit('player', a.damage)
      }
    } else if (!a.hit && !a.ready) {
      a.ready = true
      sfx('select')
    }
  }

  function update(dt, input, hit) {
    state.time += dt
    for (const fx of state.impacts) fx.age += dt
    for (const echo of state.trail) echo.age += dt
    state.impacts = state.impacts.filter(fx => fx.age < .55)
    state.trail = state.trail.filter(echo => echo.age < .17)
    if (state.strike) {
      state.strike.age += dt
      if (state.strike.age >= .52) state.strike = null
    }
    const action = move(dt, input)
    attackHero(dt, hit)
    attackBoss(dt, input, hit)
    return action
  }

  return { state, update }
}
