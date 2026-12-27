import { createPortrait } from '../portraits.js'
import { followSteps, horizontal } from '../../../art/sprites/motion.js'
import { createFinale } from './fight.js'
import { drawFinale } from './render.js'
import { drawGiantPortrait } from './giant.js'

export const title = 'Последний пар'
export const hint = 'A/D бег · Пробел прыжок · Shift рывок · ЛКМ удар вблизи · Зажми для серии'
export const pixelSize = 1

export function createPhase({ hat, random } = {}) {
  const { state, update } = createFinale(random)
  const steps = followSteps(state.hero)
  return {
    update(dt, input, hit) {
      const result = update(dt, input, hit)
      const { hero } = state
      steps(dt, hero.dash ? hero.dir : horizontal(input) || (hero.x < 480 ? 1 : -1), .79)
      return result
    },
    draw: (ctx, heat) => drawFinale(ctx, state, hat, heat),
    drawPortrait: createPortrait(state, drawGiantPortrait),
    drawVictory: (ctx, progress, heat) => drawFinale(ctx, state, hat, heat, progress),
  }
}
