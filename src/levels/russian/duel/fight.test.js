import assert from 'node:assert/strict'
import test from 'node:test'
import { createDuel } from './fight.js'

function duel(fps = 60) {
  const { state, update } = createDuel(() => 0.38)
  const hits = [], bossHeat = []
  let previous
  function frame(key) {
    const input = { down: code => code === key, pressed: code => code === key && key !== previous }
    update(1 / fps, input, (target, amount) => {
      assert.ok(amount > 0)
      hits.push(target)
      if (target === 'boss') bossHeat.push(amount)
    })
    previous = key
  }
  function until(condition) {
    for (let i = 0; i < fps * 3 && !condition(); i++) frame()
    assert.ok(condition(), 'Ожидаемое событие не произошло за три секунды')
  }
  return { state, hits, bossHeat, frame, until }
}

test('После прыжка герой возвращается на пол и перестаёт падать', () => {
  const { state: { hero }, frame, until } = duel()
  frame('KeyW')
  assert.ok(hero.h > 0 && hero.vy > 0)
  until(() => hero.vy < 0)
  until(() => hero.h === 0)
  assert.equal(hero.vy, 0)
})

for (const [kind, name, key] of [
  ['light', 'Лёгкий удар', 'Space'],
  ['air', 'Удар в прыжке', 'Space'],
  ['heavy', 'Тяжёлый удар', 'KeyS'],
]) {
  test(`${name} добавляет деду жар ровно один раз`, () => {
    const { state, hits, frame, until } = duel()
    state.hero.x = state.boss.x - 130
    if (kind === 'air') frame('KeyW')
    frame(key)
    assert.equal(state.action?.kind, kind)
    assert.deepEqual(hits, [])
    until(() => !state.action)
    assert.deepEqual(hits, ['boss'])
  })
}

test('Дед сближается, предупреждает замахом и бьёт только после него', () => {
  const { state, hits, until } = duel()
  const gap = () => Math.abs(state.hero.x - state.boss.x)
  const start = gap()
  until(() => state.attack)
  assert.ok(gap() < start)
  assert.ok(state.attack.until > 0)
  until(() => !state.attack || hits.length > 0)
  assert.equal(state.attack, null)
  assert.deepEqual(hits, ['player'])
})

test('Двойное нажатие даёт рывок сквозь летящий уголь', () => {
  const { state, frame, hits } = duel()
  frame('KeyD')
  frame()
  state.prop = { kind: 'coal', x: state.hero.x, y: 389, age: 1, warning: 0.47, dir: 1 }
  frame('KeyD')
  assert.ok(state.hero.dash > 0)
  assert.deepEqual(hits, [])
})

test('Ковш отражает падающее ведро и наносит один ответный удар', () => {
  const { state, hits, frame, until } = duel()
  state.prop = { kind: 'bucket', x: state.hero.x, y: 114, age: .66, warning: .59, dir: 1 }
  frame('KeyS')
  until(() => !state.prop)
  assert.equal(state.fx.at(-1).kind, 'parry')
  assert.deepEqual(hits, ['boss'])
})

test('После приземления в углу бойцы не застревают друг в друге', () => {
  const { state, frame } = duel()
  state.hero.x = 911
  state.boss.x = 875
  frame()
  assert.ok(state.hero.x - state.boss.x > 75)
  assert.ok(state.hero.x < 960)
})
