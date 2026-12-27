import { createPortrait } from '../portraits.js'
import { followSteps } from '../../../art/sprites/motion.js'
import { createDuel } from './fight.js'
import { airborne, base } from './platforms.js'
import { drawDuel } from './render.js'

export const title = 'Дуэль на вениках'
export const hint = 'A/D бег · Пробел прыжок · ЛКМ веник · S ковш · Shift рывок · S+Пробел вниз'
export const pixelSize = 1

// Цикл шага и приземление зависят от высоты над опорой, а не над полом бани.
function followFighter(actor, direction) {
  const pose = {
    get x() { return actor.x },
    get h() { return actor.h - base(actor) },
    get dash() { return actor.dash },
  }
  const follow = followSteps(pose, direction)
  actor.motion = pose.motion
  return follow
}

export function createPhase({ hat, random } = {}) {
  const { state, update } = createDuel(random)
  const hero = followFighter(state.hero)
  const boss = followFighter(state.boss, -1)
  return {
    update(dt, input, hit) {
      const before = state.time, bossX = state.boss.x
      const result = update(dt, input, hit)
      const elapsed = state.time - before
      const { hero:player, boss:elder } = state
      const inFlight = airborne(player) && player.hurt <= 0 && Math.sign(player.vx)
      hero(elapsed, player.dash ? Math.sign(player.vx) : player.axis || inFlight || player.dir, 1.02)
      const moving = elder.walk && !state.attack && elder.hurt <= 0
      boss(elapsed, moving ? Math.sign(elder.x - bossX) : elder.dir, 1.22)
      return result
    },
    drawPortrait: createPortrait(state),
    draw: (ctx, heat) => drawDuel(ctx, state, hat, heat),
  }
}
