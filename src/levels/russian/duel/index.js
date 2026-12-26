import { createDuel } from './fight.js'
import { drawDuel } from './render.js'

export const title = 'Дуэль на вениках'
export const hint = 'A/D бег · Shift рывок · W прыжок · Пробел веник · Зажми S и отпусти — ковш'
export const pixelSize = 1

export function createPhase({ hat, random } = {}) {
  const { state, update } = createDuel(random)
  return { update, draw: ctx => drawDuel(ctx, state, hat) }
}
