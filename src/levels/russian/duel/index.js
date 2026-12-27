import { createPortrait } from '../portraits.js'
import { followSteps, horizontal } from '../../../art/sprites/motion.js'
import { createDuel } from './fight.js'
import { drawDuel } from './render.js'

export const title = 'Дуэль на вениках'
export const hint = 'A/D бег · Shift рывок · W прыжок · Пробел веник · Зажми S и отпусти — ковш'
export const pixelSize = 1

export function createPhase({ hat, random } = {}) {
  const { state, update } = createDuel(random)
  const hero = followSteps(state.hero)
  const boss = followSteps(state.boss, -1)
  return {
    update(dt, input, hit) {
      const before = state.time, bossX = state.boss.x
      const result = update(dt, input, hit)
      const elapsed = state.time - before
      const { hero:player, boss:elder } = state
      const airborne = player.h && player.hurt <= 0 && Math.sign(player.vx)
      hero(elapsed, player.dash ? Math.sign(player.vx) : horizontal(input) || airborne, 1.02)
      const moving = elder.walk && !state.attack && elder.hurt <= 0
      boss(elapsed, moving ? Math.sign(elder.x - bossX) : elder.dir, 1.22)
      return result
    },
    drawPortrait: createPortrait(state),
    draw: (ctx, heat) => drawDuel(ctx, state, hat, heat),
  }
}
