import assert from 'node:assert/strict'
import test from 'node:test'
import { createDuel } from './fight.js'
import { platforms } from './platforms.js'

const logs = platforms.find(p => p.id === 'logs')

function jump(fps = 60, x) {
  const { state, update } = createDuel(() => .38)
  const { hero, boss } = state
  if (x !== undefined) hero.x = x
  const hits = []
  let held = []
  function frame(...keys) {
    update(1 / fps, {
      down: key => keys.includes(key),
      pressed: key => keys.includes(key) && !held.includes(key),
    }, (target, amount, info) => hits.push([target, info.kind]))
    held = keys
  }
  function until(done, ...keys) {
    for (let i = 0; i < fps * 3 && !done(); i++) frame(...keys)
    assert.ok(done(), 'Событие не произошло за три секунды')
  }
  frame('Space')
  assert.ok(hero.vy > 0)
  assert.equal(state.action, null)
  until(() => hero.vy < 0)
  const peak = hero.h
  until(() => hero.vy === 0)
  return { state, hero, boss, frame, until, hits, peak }
}

test('Прыжок снизу проходит сквозь каждую площадку, при снижении герой встаёт на неё', () => {
  assert.equal(platforms.length, 3)
  for (const fps of [30, 60, 120]) {
    for (const p of platforms) {
      const { hero, peak, frame } = jump(fps, (p.left + p.right) / 2)
      assert.ok(peak > p.h)
      frame()
      assert.equal(hero.platform, p)
      assert.equal(hero.h, p.h)
    }
  }
})

test('За краем поленницы герой падает на пол', () => {
  const { hero, until } = jump()
  assert.equal(hero.platform, logs)
  until(() => hero.x > logs.right, 'KeyD')
  assert.ok(!hero.platform && hero.vy < 0)
  until(() => hero.h === 0)
})

test('S и пробел спускают сквозь доску без удара, даже с заряженным ковшом', () => {
  for (const charge of [false, true]) {
    const { state, hero, frame, until, hits } = jump()
    if (charge) until(() => state.action?.charge === 1, 'KeyS')
    frame('KeyS', 'Space')
    assert.ok(hero.h < logs.h && hero.vy < 0)
    assert.equal(state.action, null)
    until(() => hero.h === 0, 'KeyS')
    frame()
    assert.equal(state.action, null)
    assert.deepEqual(hits, [])
  }
})

test('Дед запрыгивает следом на стартовую поленницу, оба могут ударить', () => {
  const { hero, boss, frame, until, hits } = jump()
  until(() => boss.platform === logs)
  assert.equal(boss.h, hero.h)
  frame('MouseLeft')
  until(() => hits.length === 2)
  assert.deepEqual(hits[0], ['boss', 'light'])
  assert.equal(hits[1][0], 'player')
  assert.equal(boss.platform, logs)
})

test('Катящееся полено проходит под ногами героя на поленнице', () => {
  const { state, hero, until, hits } = jump()
  state.prop = { kind:'log', age:0, warning:0, x:hero.x + 120, y:376, dir:-1 }
  until(() => !state.prop || state.prop.x < hero.x - 100)
  assert.ok(state.prop)
  assert.equal(hero.platform, logs)
  assert.deepEqual(hits, [])
})
