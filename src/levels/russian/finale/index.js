import { createFinale } from './fight.js'
import { drawFinale } from './render.js'

export const title = 'Последний пар'
export const hint = 'A/D бег · W прыжок · Shift рывок · Подойди к деду и держи пробел · В ответ — крит'
export const pixelSize = 1

export function createPhase({ hat, random } = {}) {
  const { state, update } = createFinale(random)
  return {
    update,
    draw: (ctx, heat) => drawFinale(ctx, state, hat, heat?.boss ?? 200/3),
    drawVictory: (ctx, progress) => drawFinale(ctx, state, hat, 100, progress),
  }
}
