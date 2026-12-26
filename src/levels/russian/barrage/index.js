import { drawBarrage } from './render.js'

export const title = 'Ливень из ковшей'
export const hint = 'WASD / стрелки — бег · Shift — рывок · В пару ищи просвет · Автострельба'
export const pixelSize = 1

const dashDuration = 0.22
const dashLength = 168
const fansPerWave = 5
const windup = 0.32
const radius = 13

function direction(key) {
  return {
    x: (key('KeyD') || key('ArrowRight')) - (key('KeyA') || key('ArrowLeft')),
    y: (key('KeyS') || key('ArrowDown')) - (key('KeyW') || key('ArrowUp')),
  }
}

function move(hero, dt, input, steam) {
  const held = direction(input.down)
  const tap = direction(input.pressed)
  const shift = input.pressed('ShiftLeft') || input.pressed('ShiftRight')
  hero.tapWindow -= dt
  hero.cooldown = Math.max(0, hero.cooldown - dt)
  let double = false
  if (tap.x || tap.y) {
    double = hero.tapWindow > 0 && tap.x === hero.tap.x && tap.y === hero.tap.y
    hero.tap = tap
    hero.tapWindow = 0.24
  }
  const start = (shift || double) && !hero.cooldown
  if (start) {
    const auto = Math.sign((steam?.gap ?? 480) - hero.x) || -1
    hero.dir = held.x || held.y ? held : tap
    if (!hero.dir.x && !hero.dir.y) hero.dir = { x: auto, y: 0 }
    hero.dash = dashDuration
    hero.cooldown = 0.73
    hero.tapWindow = 0
  }

  const dashing = hero.dash > 0
  const { x, y } = dashing ? hero.dir : held
  const distance = dashing ? dashLength * Math.min(dt, hero.dash) / dashDuration : 280 * dt
  const step = distance / Math.max(1, Math.hypot(x, y))
  hero.walk = Number(!!(x || y))
  hero.dash = Math.max(0, hero.dash - dt)
  hero.y = Math.max(232, Math.min(414, hero.y + y * step))
  const edge = 170 - (hero.y - 232) * 0.6
  hero.x = Math.max(edge, Math.min(960 - edge, hero.x + x * step))
  if (start) return 'dash'
}

// Фиксируем точку вылета и направления до взмаха ковша.
function aimFan(hero) {
  const dir = hero.x < 480 ? -1 : 1
  const x = 480 + dir * 108, y = 162
  const aim = Math.atan2(hero.y - y, hero.x - x)
  const angles = []
  for (let i = -6; i <= 6; i++) {
    const angle = aim + i * 0.33
    if (angle > 0 && angle < Math.PI) angles.push(angle)
  }
  return { x, y, dir, angles }
}

export function createPhase({ hat } = {}) {
  const hero = { x: 480, y: 380, walk: 0, hurt: 0, dash: 0, cooldown: 0, tapWindow: 0, radius }
  const state = { time: 0, hero, hat, fan: null, steam: null, drops: [], impacts: [], swing: 0, charge: 0, shot: 0, dir: 1 }
  let volley = 0.6, fans = 0

  function launch(x, y, angle, speed, hot) {
    state.drops.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, hot })
  }

  function strike(hit, target, amount) {
    const hurt = target === 'player'
    const kind = hurt ? 'hurt' : 'light'
    hit(target, amount, { kind })
    if (hurt) hero.hurt = 0.35
    state.impacts.push({
      x: hurt ? hero.x : 480, y: hurt ? hero.y : 124,
      dir: state.dir, age: 0, kind, amount,
    })
  }

  function attack(dt, hit) {
    state.swing = Math.max(0, state.swing - dt / 0.23)
    const steam = state.steam
    if (steam) {
      if (steam.age < steam.warning && steam.age + dt >= steam.warning) state.swing = 1
      steam.age += dt
      steam.front = 178 + Math.max(0, steam.age - steam.warning) * 400
      steam.safe = Math.abs(hero.x - steam.gap) <= steam.halfGap - radius
      state.charge = steam.age < steam.warning ? steam.age / steam.warning : 0
      if (!steam.hit && !steam.safe && !hero.dash && Math.abs(hero.y - steam.front) < radius + 14) {
        strike(hit, 'player', 0.9)
        steam.hit = true
      }
      if (steam.front >= 458) state.steam = null
      return
    }

    volley -= dt
    if (fans === fansPerWave) {
      if (volley > 0) return
      // На дальних диагоналях капли ещё в полёте. Предупреждение всегда безопасно.
      state.drops = state.drops.filter(drop => !drop.hot)
      // До середины просвета 0,6 с ходьбы или ровно один рывок.
      const gap = hero.x + (hero.x < 480 ? dashLength : -dashLength)
      state.steam = { gap, halfGap: 72, age: 0, warning: 1.2, front: 178, hit: false, safe: false }
      fans = 0
      volley = 0.5
      return
    }
    if (volley > windup) return
    state.fan ??= aimFan(hero)
    state.dir = state.fan.dir
    state.charge = 1 - volley / windup
    if (volley > 0) return
    const { x, y, angles } = state.fan
    for (const angle of angles) launch(x, y, angle, 210, true)
    state.fan = null
    state.charge = 0
    state.swing = 1
    fans++
    volley += fans === fansPerWave ? 2.5 : 0.94
  }

  function update(dt, input, hit) {
    state.time += dt
    hero.hurt = Math.max(0, hero.hurt - dt)
    for (const effect of state.impacts) effect.age += dt
    state.impacts = state.impacts.filter(effect => effect.age < 0.55)
    const action = move(hero, dt, input, state.steam)
    attack(dt, hit)
    state.shot -= dt
    if (state.shot <= 0) {
      state.shot += 0.36
      const x = hero.x + (hero.x > 480 ? -1 : 1) * 38
      const y = hero.y - 20
      launch(x, y, Math.atan2(90 - y, 480 - x), 680, false)
    }
    state.drops = state.drops.filter(drop => {
      drop.x += drop.vx * dt
      drop.y += drop.vy * dt
      if (!drop.hot && drop.y <= 105) {
        strike(hit, 'boss', 0.23)
        return false
      }
      if (drop.hot && !hero.hurt && !hero.dash && Math.hypot(hero.x - drop.x, hero.y - drop.y) < radius + 10) {
        strike(hit, 'player', 0.95)
        return false
      }
      return drop.x > -10 && drop.x < 970 && drop.y > 0 && drop.y < 490
    })
    return action
  }

  return { update, draw: ctx => drawBarrage(ctx, state) }
}
