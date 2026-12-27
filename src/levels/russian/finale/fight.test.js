import assert from 'node:assert/strict'
import test from 'node:test'
import { createFinale } from './fight.js'

// Один вызов разыгрывает замах деда и две попытки контратаки.
function fight(fps = 60) {
  const { state, update } = createFinale(() => .37)
  return function turn({ dodge = true, reaction = .32 } = {}) {
    const a = state.attack
    const hits = []
    let previous
    const frame = key => {
      const down = code => key === code
      update(1 / fps, { down, pressed: code => down(code) && code !== previous },
        (target, amount, info) => hits.push({ target, amount, ...info }))
      previous = key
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
        frame('Space')
      } else {
        // Через руку рывок делаем чуть до встречи. Для круга и печи хватит рывка при замахе.
        const crossing = .5 + a.dir * (state.hero.x - 480) / 1160
        wait(a.kind === 'sweep' ? a.windup + a.active * crossing - .12 : .35)
        frame('ShiftLeft')
      }
    }
    wait(a.open)
    // Просвет или рывок может увести за плечо. После удара возвращаемся в радиус веника.
    while (state.hero.x < 280 || state.hero.x > 680) {
      assert.equal(state.attack, a)
      frame(state.hero.x < 280 ? 'KeyD' : 'KeyA')
    }
    wait(a.open + reaction)
    frame('MouseLeft')
    frame()
    frame('MouseLeft')
    wait(a.duration)
    return { a, hits }
  }
}

test('Пробел, W и стрелка вверх запускают прыжок без удара', () => {
  for (const jump of ['Space', 'KeyW', 'ArrowUp']) {
    const { state, update } = createFinale()
    const hits = []
    for (let i = 0; i < 60; i++) {
      update(1/60, {
        down: key => key === jump,
        pressed: key => key === jump && i === 0,
      }, target => hits.push(target))
      if (!i) assert.ok(state.hero.h > 0, jump)
      assert.equal(state.strike, null, jump)
    }
    assert.equal(state.hero.h, 0, jump)
    assert.deepEqual(hits, [], jump)
  }
})

test('Короткий клик ЛКМ между кадрами даёт ровно один удар и не вызывает прыжок', () => {
  const { state, update } = createFinale()
  const hits = []
  for (let i = 0; i < 60; i++) {
    update(1/60, {
      down: () => false,
      pressed: key => key === 'MouseLeft' && i === 0,
    }, (target, amount, info) => hits.push([target, info.kind]))
    assert.equal(state.hero.h, 0)
  }
  assert.deepEqual(hits, [['boss', 'light']])
})

test('Клики во время возврата веника ставят в очередь ровно один следующий взмах', () => {
  for (const fps of [30, 60, 120]) {
    const { state, update } = createFinale()
    const hits = []
    for (let frame = 0; frame < 1.2*fps; frame++) {
      update(1/fps, {
        down: () => false,
        pressed: key => key === 'MouseLeft' && [0, fps/6, fps/3].includes(frame),
      }, (target, amount, info) => hits.push([target, info.kind, state.time]))
    }
    assert.deepEqual(hits.map(([target, kind]) => [target,kind]), [['boss','light'],['boss','light']])
    assert.ok(hits[1][2]-hits[0][2] >= .56)
  }
})

test('На краях арены веник не достаёт деда. В пределах плеч удар проходит сразу', () => {
  for (const x of [52, 279, 280, 320, 480, 680, 681, 908]) {
    const { state, update } = createFinale()
    state.hero.x = x
    const click = key => key === 'MouseLeft'
    const hits = []
    update(1/60, { down: click, pressed: click }, target => hits.push(target))
    const near = x >= 280 && x <= 680
    assert.deepEqual(hits, near ? ['boss'] : [], 'позиция ' + x)
    assert.equal(!!state.strike.miss, !near)
    assert.equal(state.impacts.length, Number(near))
  }
})

test('Промах издали не тратит контрудар. Можно вернуться к деду и ответить', () => {
  const { state, update } = createFinale()
  const hits = []
  let previous
  const frame = key => {
    const down = code => code === key
    update(1/60, { down, pressed: code => down(code) && code !== previous },
      (target, amount, details) => hits.push([target, details.kind]))
    previous = key
  }
  for (let i = 0; i < 94; i++) frame(i < 36 ? 'KeyA' : null)
  frame('MouseLeft')
  assert.equal(state.strike.miss, true)
  assert.ok(!state.attack.answered)
  for (let i = 0; i < 37; i++) frame('KeyD')
  frame('MouseLeft')
  assert.deepEqual(hits, [['boss', 'parry']])
})

test('После пропущенного удара игрок получает жар один раз и может бить обычным ударом', () => {
  const turn = fight()
  for (const [kind, damage] of [['slam', 4.6], ['wave', 4], ['furnace', 5], ['sweep', 4.8]]) {
    const { a, hits } = turn({ dodge: false })
    assert.equal(a.kind, kind)
    assert.deepEqual(hits.map(hit => hit.target), ['player', 'boss'], kind)
    assert.equal(hits[0].amount, damage)
    assert.equal(hits[1].kind, 'light')
  }
})

test('Удержание ЛКМ даёт серию, чистый уход усиливает один взмах', () => {
  const { state, update } = createFinale()
  const hits = []
  for (let i = 0; i < 150; i++) {
    update(1/60, {
      down: key => key === 'MouseLeft',
      pressed: key => (key === 'MouseLeft' && i === 0) || (key === 'ShiftRight' && i === 25),
    }, (target, amount, info) => hits.push({ target, amount, ...info, time: state.time }))
  }
  assert.ok(hits[0].time < .02)
  assert.ok(hits.every(hit => hit.target === 'boss'))
  assert.deepEqual(hits.map(hit => hit.kind), ['light', 'light', 'light', 'parry', 'light'])
  assert.ok(hits[3].amount > hits[0].amount)
  assert.equal(hits[3].crit, false)
})

test('Ранний ответ сильнее обычного, повторный клик не даёт второго удара', () => {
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
