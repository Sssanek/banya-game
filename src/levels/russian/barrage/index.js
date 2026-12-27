import { createPortrait } from '../portraits.js'
import { followSteps, horizontal } from '../../../art/sprites/motion.js'
import { shot } from './cast.js'
import { createBoss, updateBoss } from './boss.js'
import { drawBarrage } from './render.js'

export const title = 'Ливень из ковшей'
export const hint = 'WASD / стрелки — бег · Shift — рывок · Уходи от меток · Автострельба'
export const pixelSize = 1

const dashDuration = 0.22
const dashLength = 168
const radius = 13
// При выстреле раз в 0,36 с и фоновом нагреве деда 0,076/с полка занимает около 44 с.
const heat = { shot: 0.25, drop: 3.6, bucket: 4.9, steam: 3.4, rush: 5.9 }

function direction(key) {
  return {
    x: (key('KeyD') || key('ArrowRight')) - (key('KeyA') || key('ArrowLeft')),
    y: (key('KeyS') || key('ArrowDown')) - (key('KeyW') || key('ArrowUp')),
  }
}

function move(hero, dt, input, attack) {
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
    const auto = Math.sign((attack?.gap ?? 480) - hero.x) || -1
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
  hero.dash = Math.max(0, hero.dash - dt)
  hero.y = Math.max(232, Math.min(414, hero.y + y * step))
  const edge = 170 - (hero.y - 232) * 0.6
  hero.x = Math.max(edge, Math.min(960 - edge, hero.x + x * step))
  if (start) return 'dash'
}

export function createPhase({ hat } = {}) {
  const hero = { x: 480, y: 380, hurt: 0, dash: 0, cooldown: 0, tapWindow: 0, radius, dashLength }
  const boss = createBoss()
  const stepHero = followSteps(hero)
  const stepBoss = followSteps(boss)
  const state = { time: 0, hero, boss, hat, drops: [], impacts: [], shot: 0 }

  function strike(hit, target, amount) {
    const hurt = target === 'player'
    const kind = hurt ? 'hurt' : 'light'
    if (hurt) {
      if (hero.hurt || hero.dash) return false
      hero.hurt = 0.35
    }
    hit(target, amount, { kind })
    state.impacts.push({
      x: hurt ? hero.x : boss.x, y: hurt ? hero.y : boss.y - boss.lift - 80,
      dir: boss.dir, age: 0, kind, amount,
    })
    return true
  }

  function update(dt, input, hit) {
    state.time += dt
    hero.hurt = Math.max(0, hero.hurt - dt)
    for (const effect of state.impacts) effect.age += dt
    state.impacts = state.impacts.filter(effect => effect.age < 0.55)
    const action = move(hero, dt, input, boss.attack)
    stepHero(dt, hero.dash ? hero.dir.x : horizontal(input), 0.625 + (hero.y - 232) / 960)
    const burn = attack => strike(hit, 'player', heat[attack])
    updateBoss(boss, dt, hero, state.drops, burn)
    stepBoss(dt, boss.dir, 1.12)
    state.shot -= dt
    if (state.shot <= 0) {
      state.shot += shot.period
      const dir = hero.x > boss.x ? -1 : 1
      const x = hero.x + dir*shot.x, y = hero.y + shot.y
      state.splash = { x, y, dir }
      state.drops.push({ hot: false, x, y })
    }
    state.drops = state.drops.filter(drop => {
      if (!drop.hot) {
        // Автострельба догоняет деда и в прыжке, и на обратном пути.
        const dx = boss.x - drop.x, dy = boss.y - boss.lift - 80 - drop.y
        const distance = Math.hypot(dx, dy)
        if (distance <= 22 + 680 * dt) {
          strike(hit, 'boss', heat.shot)
          return false
        }
        drop.vx = 680 * dx / distance
        drop.vy = 680 * dy / distance
      }
      drop.x += drop.vx * dt
      drop.y += drop.vy * dt
      if (drop.hot && Math.hypot(hero.x - drop.x, hero.y - drop.y) < radius + 10 && burn('drop')) return false
      return drop.x > -10 && drop.x < 970 && drop.y > 0 && drop.y < 490
    })
    return action
  }

  return {
    update,
    draw: (ctx, gauges) => drawBarrage(ctx, state, gauges),
    drawPortrait: createPortrait(state),
  }
}
