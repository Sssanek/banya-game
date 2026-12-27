import assert from 'node:assert/strict'
import test from 'node:test'
import { arenaWidth, createDuel } from './fight.js'
import { airborne } from './platforms.js'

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

test('Бойцы разгоняются на широкой полке и успевают сблизиться при разной частоте кадров', () => {
  for (const fps of [30, 60, 120]) {
    const { state: { hero, boss }, frame } = duel(fps)
    const start = hero.x, elder = boss.x
    for (let i = 0; i < fps / 3; i++) frame('KeyD')
    const scale = 960 / arenaWidth
    const distance = (hero.x - start) * scale
    assert.ok(distance > 129 && distance < 146)
    assert.ok(Math.abs((elder - boss.x) * scale * 3 - 258.33) < .01)
    assert.equal(hero.vx * scale, 475)
    const turn = hero.x
    frame('KeyA')
    assert.ok(hero.x < turn, 'С первого кадра уходим от деда')
    for (let i = 1; i < Math.ceil(fps * .05); i++) frame('KeyA')
    assert.equal(hero.vx * scale, -475)
  }
})

test('При перекрытии A и D побеждает последнее нажатие, а отпускание возвращает управление', () => {
  for (const [left, right] of [['KeyA','KeyD'], ['ArrowRight','ArrowLeft']]) {
    const { state: { hero }, update } = createDuel(() => .38)
    let held = []
    function frame(...keys) {
      update(1 / 60, {
        down: key => keys.includes(key),
        pressed: key => keys.includes(key) && !held.includes(key),
      }, () => {})
      held = keys
    }
    for (let i = 0; i < 10; i++) frame(right)
    const dir = Math.sign(hero.vx)
    for (let i = 0; i < 5; i++) {
      frame(left, right)
      assert.equal(Math.sign(hero.vx), -dir)
    }
    frame(right)
    assert.equal(Math.sign(hero.vx), dir)
    assert.equal(hero.dash, 0)
    frame()
    frame()
    frame()
    assert.equal(hero.vx, 0)
  }
})

test('На правом краю новой полки попадает только дотянувшийся веник', () => {
  for (const distance of [168, 169]) {
    const { state, frame, hits } = duel()
    state.hero.x = arenaWidth - 48
    state.boss.x = state.hero.x - distance
    state.attack = { kind:'swat', until:.5, windup:.5 }
    for (let i = 0; i < 6; i++) frame('MouseLeft')
    assert.deepEqual(hits, distance === 168 ? ['boss'] : [])
  }
})

test('После прыжка герой возвращается на пол и перестаёт падать', () => {
  const { state: { hero }, frame, until } = duel()
  hero.x = 408
  frame('Space')
  assert.ok(hero.h > 0 && hero.vy > 0)
  until(() => hero.vy < 0)
  until(() => hero.h === 0)
  assert.equal(hero.vy, 0)
})

test('Быстрый клик между кадрами даёт один взмах, удержание ЛКМ повторяет удар', () => {
  for (const hold of [false, true]) {
    const { state, update } = createDuel(() => .38)
    state.boss.x = state.hero.x + 121
    const hits = []
    for (let i = 0; i < 41; i++) {
      update(1/60, {
        down: key => hold && key === 'MouseLeft',
        pressed: key => !i && key === 'MouseLeft',
      }, (target, amount, info) => hits.push([target, info.kind]))
    }
    assert.equal(state.hero.h, 0)
    assert.deepEqual(hits, Array(hold ? 2 : 1).fill(['boss', 'light']))
  }
})

for (const [kind, name, key] of [
  ['light', 'Лёгкий удар', 'MouseLeft'],
  ['air', 'Удар в прыжке', 'MouseLeft'],
  ['heavy', 'Тяжёлый удар', 'KeyS'],
]) {
  test(`${name} добавляет деду жар ровно один раз`, () => {
    const { state, hits, frame, until } = duel()
    state.hero.x = state.boss.x - 130
    if (kind === 'air') frame('Space')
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

test('У второго удара свой замах, из связки можно выйти на Shift даже после попадания', () => {
  for (const fps of [30, 60, 120]) {
    for (const dodge of [false, true]) {
      const { state, frame, hits, until } = duel(fps)
      until(() => state.followUp)
      const first = state.boss.strikeKind
      const start = state.time
      assert.deepEqual(hits, ['player'])
      until(() => state.attack)
      const second = state.attack
      assert.ok(state.time - start >= .28 && state.time - start < .32)
      assert.ok(second.followUp && second.windup >= .43)
      assert.notEqual(second.kind, first)
      until(() => second.until < .36)
      assert.deepEqual(hits, ['player'])
      if (dodge) frame('ShiftLeft')
      until(() => !state.attack)
      assert.equal(state.followUp, false, 'У деда не бывает тройного удара')
      assert.deepEqual(hits, dodge ? ['player'] : ['player', 'player'])
    }
  }
})

test('Дальний рывок деда накрывает отмеченное место, цель зафиксирована при замахе', () => {
  const { state, update } = createDuel(() => .5)
  const hits = []
  state.hero.x = 205
  state.boss.x = 940
  const input = { down:() => false, pressed:() => false }
  const frame = () => update(1/60, input, (target, amount) => hits.push([target, amount]))
  for (let i = 0; i < 60 && !state.attack; i++) frame()
  const rush = state.attack
  assert.equal(rush.kind, 'rush')
  assert.ok(rush.from - rush.to > 300)
  assert.deepEqual(hits, [])
  for (let i = 0; i < 60 && state.attack; i++) frame()
  assert.equal(state.boss.x, rush.to)
  assert.deepEqual(hits, [['player', 1.53]])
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

test('Рывок из угла срабатывает, даже если первый тап пришёлся на стоп-кадр', () => {
  const { state, frame, until } = duel()
  state.hero.x = 48
  state.boss.x = 137
  frame('MouseLeft')
  until(() => state.freeze > 0)
  frame('KeyD')
  for (let i = 0; i < 4; i++) frame()
  frame('KeyD')
  assert.ok(state.hero.dash > 0)
  until(() => state.hero.dash <= 0)
  assert.ok(state.hero.x > state.boss.x)
})

for (const shift of ['ShiftLeft', 'ShiftRight']) {
  test(shift + ' без направления выводит за спину деда из обоих углов', () => {
    for (const fps of [30, 60, 120]) {
      for (const side of [1, -1]) {
        const { state: { hero, boss }, frame, until } = duel(fps)
        hero.x = side === 1 ? 48 : arenaWidth - 48
        boss.x = hero.x + side * 89
        frame(shift)
        assert.ok(hero.dash > 0)
        until(() => !hero.dash)
        assert.ok((hero.x - boss.x) * side > 0)
        frame(shift)
        assert.equal(hero.dash, 0)
        until(() => !hero.cooldown)
        frame(shift)
        assert.ok(hero.dash > 0)
      }
    }
  })
}

test('Shift учитывает удерживаемое направление и не повторяется от удержания', () => {
  for (const [key, dir] of [['KeyA', -1], ['ArrowRight', 1]]) {
    const { state: { hero }, update } = createDuel(() => .38)
    hero.x = arenaWidth / 2
    let dashes = 0
    for (let i = 0; i < 60; i++) {
      const input = { down: code => code === key || code === 'ShiftLeft', pressed: code => !i && code === 'ShiftLeft' }
      if (update(1 / 60, input, () => {}) === 'dash') dashes++
      if (!i) assert.equal(Math.sign(hero.vx), dir)
    }
    assert.equal(dashes, 1)
  }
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
  state.hero.x = arenaWidth - 49
  state.boss.x = arenaWidth - 85
  frame()
  assert.ok(state.hero.x - state.boss.x > 75)
  assert.equal(state.hero.x, arenaWidth - 48)
})

test('Веник даёт разный жар, крит удваивает его, а цифра совпадает с попаданием', () => {
  function swing(chance, spread) {
    const values = [.5, chance, spread]
    const { state, update } = createDuel(() => values.shift() ?? .5)
    state.hero.x = state.boss.x - 130
    const input = { down: key => key === 'MouseLeft', pressed: () => false }
    const hits = []
    for (let i = 0; i < 10; i++) update(1 / 60, input, (target, amount) => hits.push(amount))
    assert.deepEqual(hits, [state.fx[0].amount])
    assert.equal(state.fx[0].crit, chance < .1)
    return hits[0]
  }
  assert.ok(swing(.5, .8) > swing(.5, .2))
  assert.equal(swing(.01, .5), 2 * swing(.5, .5))
})

for (const key of ['KeyS', 'ArrowDown']) {
  test(`${key} заряжает ковш до отпускания и усиливает ровно один удар`, () => {
    function strike(frames) {
      const { state, hits, bossHeat, frame, until } = duel()
      state.hero.x = state.boss.x - 130
      for (let i = 1; i <= frames; i++) {
        frame(key)
        assert.equal(state.action?.kind, 'heavy')
        assert.equal(state.action.charging, true)
        if (i === 25) assert.ok(state.action.charge > 0 && state.action.charge < 1)
        // 0,85 с при 60 FPS плюс один кадр на начало замаха.
        if (i >= 52) assert.equal(state.action.charge, 1)
      }
      assert.deepEqual(hits, [])
      frame()
      until(() => !state.action)
      assert.equal(bossHeat.length, 1)
      return bossHeat[0]
    }
    assert.ok(strike(66) > strike(1))
  })
}

for (const [side, edge, direction, key] of [
  ['левого', 48, 1, 'KeyD'],
  ['правого', arenaWidth - 48, -1, 'KeyA'],
]) {
  for (const jump of [true, false]) {
    test(`${jump ? 'Прыжок без направления' : 'Двойное нажатие'} выводит из ${side} угла за спину деда`, () => {
      for (const fps of [30, 60, 120]) {
        const { state: { hero, boss }, frame, until } = duel(fps)
        hero.x = edge
        boss.x = edge + direction * 89
        if (jump) {
          frame('Space')
          assert.ok(hero.h > 0)
          until(() => !airborne(hero))
        } else {
          frame(key)
          frame()
          frame(key)
          assert.ok(hero.dash > 0)
          until(() => hero.dash <= 0)
        }
        assert.ok((hero.x - boss.x) * direction > 0, `Герой остался в углу при ${fps} FPS`)
      }
    })
  }
}
