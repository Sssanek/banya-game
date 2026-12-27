import { createPortrait } from '../portraits.js'
import { followSteps, horizontal } from '../../../art/sprites/motion.js'
import { createFinale } from './fight.js'
import { drawFinale } from './render.js'
import { drawGiantPortrait } from './giant.js'

export const title = 'Последний пар'
export const hint = 'A/D бег · W прыжок · Shift рывок · Подойди к деду и держи пробел · В ответ — крит'
export const pixelSize = 1

export function createPhase({ hat, random } = {}) {
  const { state, update } = createFinale(random)
  const steps = followSteps(state.hero)
  return {
    update(dt, input, hit) {
      const result = update(dt, input, hit)
      steps(dt, state.hero.dash ? state.hero.dir : horizontal(input), .79)
      return result
    },
    draw: (ctx, heat) => drawFinale(ctx, state, hat, heat),
    drawPortrait: createPortrait(state, drawGiantPortrait),
    drawVictory: (ctx, progress, heat) => drawFinale(ctx, state, hat, heat, progress),
  }
}
