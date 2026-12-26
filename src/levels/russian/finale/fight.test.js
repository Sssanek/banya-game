import assert from 'node:assert/strict'
import test from 'node:test'
import { createFinale } from './fight.js'

// Один вызов разыгрывает замах деда и две попытки контратаки.
function fight(fps = 60) {
  const { state, update } = createFinale(() => .37)
  return function turn({ dodge = true, reaction = .32 } = {}) {
    const a = state.attack
    const hits = []
    const frame = key => {
      const down = code => key === code
      update(1 / fps, { down, pressed: down }, (target, amount, info) => hits.push({ target, amount, ...info }))
    }
    function wait(until) {
      for (let i = 0; state.attack === a && a.age < until; i++) {
        assert.ok(i < fps * 4, `Атака ${a.kind} зависла`)
        frame()
      }
    }
    if (dodge) {
      if (a.kind === 'wave') {
        wait(a.windup - .3)
        frame('KeyW')
      } else {
        // Через руку рывок делаем чуть до встречи. Для круга и печи хватит рывка при замахе.
        const crossing = .5 + a.dir * (state.hero.x - 480) / 1160
        wait(a.kind === 'sweep' ? a.windup + a.active * crossing - .12 : .35)
        frame('ShiftLeft')
      }
    }
    wait(a.open + reaction)
    frame('Space')
    frame()
    frame('Space')
    wait(a.duration)
    return { a, hits }
  }
}

test('После пропущенного удара игрок получает жар один раз и может бить обычным ударом', () => {
  const turn = fight()
  for (const kind of ['slam', 'wave', 'furnace', 'sweep']) {
    const { a, hits } = turn({ dodge: false })
    assert.equal(a.kind, kind)
    assert.deepEqual(hits.map(hit => hit.target), ['player', 'boss'], kind)
    assert.ok(hits[0].amount > 0)
    assert.equal(hits[1].kind, 'light')
  }
})

test('Пробел с первого кадра даёт серию, чистый уход усиливает один взмах даже при удержании', () => {
  const { state, update } = createFinale()
  const hits = []
  for (let i = 0; i < 150; i++) {
    update(1/60, {
      down: key => key === 'Space',
      pressed: key => (key === 'Space' && i === 0) || (key === 'ShiftRight' && i === 25),
    }, (target, amount, info) => hits.push({ target, amount, ...info, time: state.time }))
  }
  assert.ok(hits[0].time < .02)
  assert.ok(hits.every(hit => hit.target === 'boss'))
  assert.deepEqual(hits.map(hit => hit.kind), ['light', 'light', 'light', 'parry', 'light'])
  assert.ok(hits[3].amount > hits[0].amount)
  assert.equal(hits[3].crit, false)
})

test('Ранний ответ сильнее обычного, повторный пробел не даёт второго удара', () => {
  const early = fight()({ reaction: .18 }).hits
  const late = fight()({ reaction: .35 }).hits
  assert.deepEqual(early.map(hit => hit.crit), [true])
  assert.deepEqual(late.map(hit => hit.crit), [false])
  assert.ok(early[0].amount > late[0].amount)
})

test('Все четыре атаки можно пережить и перегреть деда даже после ускорения', () => {
  for (const fps of [30, 60, 120]) {
    const turn = fight(fps)
    const initial = new Map()
    let heat = 0
    for (let round = 0; round < 24; round++) {
      const { a, hits } = turn()
      assert.deepEqual(hits.map(hit => hit.target), ['boss'], `${a.kind}, ${fps} FPS, удар ${round + 1}`)
      heat += hits[0].amount
      if (round < 4) initial.set(a.kind, a.windup)
      if (round >= 8) assert.ok(a.windup < initial.get(a.kind))
    }
    assert.ok(heat >= 100 / 3)
  }
})
