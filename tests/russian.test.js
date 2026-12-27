import assert from 'node:assert/strict'
import test from 'node:test'
import { createBattle, stepBattle } from '../src/battle/index.js'
import { phases } from '../src/levels/russian/index.js'

// Запись действий игрока в секундах от начала каждой полки.
function keysAt(phase, seconds) {
  if (phase === 1) return [seconds % 2.4 < 1.95 ? 'KeyD' : 'KeyA', 'MouseLeft']
  if (phase === 2) {
    // Дед пересекает полок три раза. Уходим вверх и возвращаемся после налёта.
    for (const start of [9.3, 20.9, 33.2]) {
      const elapsed = seconds - start
      if (elapsed >= 0 && elapsed < .5) return ['KeyW']
      if (elapsed >= 1.45 && elapsed < 1.95) return ['KeyS']
    }
    return [seconds % 3 < 1.5 ? 'KeyD' : 'KeyA']
  }

  // Запись под 140 BPM. Через восемь замахов дед ускоряется на одну долю.
  const beats = seconds * 140 / 60
  const fast = beats >= 48
  const bar = fast ? 5 : 6
  const elapsed = fast ? beats - 48 : beats
  const attack = Math.floor(elapsed / bar) % 4
  const turn = (elapsed % bar) * 60 / 140 + (fast ? .18 : 0)
  const dodge = [.6, 1, .6, 1.1][attack]
  if (turn >= dodge && turn < dodge + .08) return [attack === 1 ? 'Space' : 'ShiftLeft']
  return turn >= 1.85 ? ['MouseLeft'] : []
}

// Одна и та же запись должна встречать одни и те же броски и критические удары.
function replayRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 2**32
  }
}

for (const seed of [1, 42, 123]) test('Русская баня без предметов и шапки при 30, 60 и 120 FPS, запись ' + seed, async () => {
  for (const fps of [30, 60, 120]) {
    const battle = createBattle()
    const played = []
    for (const load of phases) {
      const phase = battle.phase
      // Фиксируем порядок атак для записи. Перемешивание проверяется в тестах финала.
      const scene = (await load()).createPhase({ random: phase === 3 ? () => .99 : replayRandom(seed) })
      let previous = []
      for (let frame = 0; frame < fps * 300 && !battle.result && battle.phase === phase; frame++) {
        const keys = keysAt(phase, frame / fps)
        const input = {
          down: key => keys.includes(key),
          pressed: key => keys.includes(key) && !previous.includes(key),
        }
        const hits = []
        scene.update(1 / fps, input, (target, amount) => hits.push({ target, amount }))
        stepBattle(battle, 1 / fps, hits)
        previous = keys
      }
      played.push(phase)
    }
    assert.deepEqual(played, [1, 2, 3], `Последовательность полок при ${fps} FPS`)
    assert.equal(battle.result, 'victory', `Исход боя при ${fps} FPS`)
  }
})
