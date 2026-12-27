import { sfx } from '../../sound.js'
import { drawCombo } from './combo.js'
import { createDialogue, drawDialogue } from './dialogue.js'

// В финале серия должна пережить следующий замах деда.
export function createCombo(shelf) {
  const state = { combo: 0, comboHeat: 0, hits: [], time: 0, comboAge: 0, streak: 0, window: shelf === 3 ? 3 : 1.65 }
  function reset() {
    state.combo = state.comboHeat = state.streak = 0
    state.hits.length = 0
  }

  function tick(dt) {
    state.time += dt
    state.comboAge += dt
    state.streak = Math.max(0, state.streak - dt)
    if (state.combo && !state.streak) reset()
  }

  function record(target, amount, { kind, crit } = {}) {
    if (amount < .1) return // жар у печи
    if (target === 'player') {
      reset()
      return 'hurt'
    }
    state.combo++
    state.comboAge = 0
    state.comboHeat += amount
    state.hits.push({ kind, crit })
    if (state.hits.length > 10) state.hits.shift()
    state.comboKind = kind
    state.comboCrit = crit
    state.streak = state.window
    if (crit || kind === 'parry' || kind === 'heavy') sfx('smash')
    else if (state.combo > 1) sfx('chain', state.combo)
    if (kind === 'parry') return 'parry'
    if (crit) return 'crit'
    if (state.combo >= 3 && state.combo % 3 === 0) return 'streak'
  }
  return { state, tick, record }
}

// Эффекты слушают попадания каждой полки. В общий бой они уходят без изменений.
export function withFeedback(scene, shelf, hat) {
  const combo = createCombo(shelf)
  const dialogue = createDialogue(shelf)
  return {
    drawVictory: scene.drawVictory,
    update(dt, input, hit) {
      combo.tick(dt)
      let topic
      const action = scene.update(dt, input, (target, amount, details) => {
        hit(target, amount)
        topic = combo.record(target, amount, details) ?? topic
      })
      if (action === 'dash') sfx('dash')
      dialogue.update(dt, topic ?? action)
    },
    draw(ctx, heat) {
      scene.draw(ctx, heat)
      // Во второй фазе можно забежать под счётчик вплотную к задней кромке.
      ctx.save()
      if (shelf === 2) ctx.scale(.8, .8)
      drawCombo(ctx, combo.state)
      ctx.restore()
      ctx.save()
      if (shelf === 2) ctx.translate(0, -12)
      drawDialogue(ctx, dialogue.current, hat, heat, scene.drawPortrait)
      ctx.restore()
    },
  }
}
