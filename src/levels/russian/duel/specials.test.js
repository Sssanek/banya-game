import assert from 'node:assert/strict'
import test from 'node:test'
import { createDuel, spinReach, steamVents } from './fight.js'
import { platforms } from './platforms.js'

function attack(kind, heroX, bossX = 1000) {
  const { state, update } = createDuel(() => .38)
  const hits = []
  state.hero.x = heroX
  state.boss.x = bossX
  state.attack = { kind, target:612, windup:.7, until:1/60 }
  function frame(key) {
    const active = code => code === key
    update(1/60, { down:active, pressed:active }, (target, amount, info) => {
      assert.ok(amount > 0)
      hits.push([target, info.kind])
    })
  }
  return { state, frame, hits }
}

test('Полено катится по полу, его можно перепрыгнуть или отбить тяжёлым ковшом', () => {
  for (const key of [undefined, 'Space', 'KeyS']) {
    const { state, frame, hits } = attack('log', 450, 740)
    frame()
    assert.equal(state.prop?.kind, 'log')
    assert.ok(state.prop.x > state.hero.x)
    frame(key)
    for (let i = 0; i < 30; i++) frame()
    if (key === 'Space') {
      assert.ok(state.prop.x < state.hero.x)
      assert.deepEqual(hits, [])
    } else {
      assert.equal(state.prop, null)
      assert.deepEqual(hits, key ? [['boss', 'parry']] : [['player', 'log']])
    }
  }
})

test('Пар обжигает на всех трёх отметках, между струями безопасно', () => {
  const vents = steamVents(612)
  assert.equal(vents.length, 3)
  for (const x of vents) {
    const { frame, hits } = attack('steam', x)
    frame()
    assert.deepEqual(hits, [['player', 'steam']])
  }
  const { frame, hits } = attack('steam', (vents[0] + vents[1])/2)
  frame()
  assert.deepEqual(hits, [])
})

test('Возвышение над струёй пара тоже не спасает от жара', () => {
  const { state, frame, hits } = attack('steam', 612)
  const bench = platforms.find(p => p.id === 'bench')
  state.hero.platform = bench
  state.hero.h = bench.h
  frame()
  assert.deepEqual(hits, [['player', 'steam']])
})

test('Круговой удар достаёт с обеих сторон в пределах радиуса, рывок спасает', () => {
  for (const side of [-1, 1]) {
    for (const distance of [spinReach - 1, spinReach + 1]) {
      const { frame, hits } = attack('spin', 612 + side * distance, 612)
      frame()
      assert.deepEqual(hits, distance < spinReach ? [['player', 'spin']] : [])
    }
  }
  const { state, frame, hits } = attack('spin', 490, 612)
  frame('ShiftLeft')
  assert.ok(state.hero.dash > 0)
  assert.ok(Math.abs(state.hero.x - state.boss.x) < spinReach)
  assert.deepEqual(hits, [])
})
