import assert from 'node:assert/strict'
import test from 'node:test'
import { createBattle, stepBattle } from '../src/battle/index.js'
import { phases } from '../src/levels/russian/index.js'

// Запись действий игрока в секундах от начала каждой полки.
function keysAt(phase, seconds) {
  if (phase === 1) return [seconds % 2.4 < 1.95 ? 'KeyD' : 'KeyA', 'Space']
  if (phase === 2) return [seconds % 3 < 1.5 ? 'KeyD' : 'KeyA']

  // В финале перебегаем на другую половину и отвечаем одним взмахом.
  const cycle = 2.45
  const turn = seconds % cycle
  if (turn >= 0.76 && turn < 1.56) return [Math.floor(seconds / cycle) % 2 ? 'KeyA' : 'KeyD']
  return turn >= 1.9 ? ['Space'] : []
}

test('Русская баня проходима без предметов и шапки при 30, 60 и 120 FPS', async () => {
  for (const fps of [30, 60, 120]) {
    const battle = createBattle()
    const played = []
    for (const load of phases) {
      const phase = battle.phase
      const scene = (await load()).createPhase()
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
