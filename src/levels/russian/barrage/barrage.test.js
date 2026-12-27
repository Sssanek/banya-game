import assert from 'node:assert/strict'
import test from 'node:test'
import { createPhase } from './index.js'
import { createBoss, updateBoss } from './boss.js'
import { keepOnBench } from './bench.js'
import { createBattle, stepBattle } from '../../../battle/index.js'

const corners = [['KeyA', 'KeyW'], ['KeyD', 'KeyW'], ['KeyA', 'KeyS'], ['KeyD', 'KeyS']]

test('кольцо доходит до дальней и боковых кромок, ноги остаются выше нижней панели', () => {
  for (const [y, expected] of [[0, 191], [310, 310], [480, 414]]) {
    for (const x of [0, 960]) {
      const hero = { x, y, radius: 13 }
      keepOnBench(hero)
      assert.equal(hero.y, expected)
      // Левая кромка проходит через (178, 178) и (10, 458), правая симметрична.
      const inset = x ? 960 - hero.x : hero.x
      const distance = ((inset - 178) * 280 + (hero.y - 178) * 168) / Math.hypot(280, 168)
      assert.ok(Math.abs(distance - hero.radius) < 1e-6)
    }
  }
})

// Пережидаем вееры и броски вёдер и сравниваем уклонения от первой завесы.
function play(fps, start, dodge) {
  const phase = createPhase()
  const burns = []
  let shots = 0
  for (let frame = 0; frame < 9 * fps; frame++) {
    const t = frame / fps
    const keys = t < 2 ? start : t >= 7.3 && t < 7.9 ? dodge : []
    phase.update(1 / fps, { down: key => keys.includes(key), pressed: () => false }, target => {
      if (t < 6.9) return
      if (target === 'player') burns.push(t)
      else shots++
    })
  }
  return { burns, shots }
}

test('пар предупреждает без урона, затем проходит от деда к нижней границе и обжигает один раз', () => {
  for (const fps of [20, 30, 60, 120]) {
    const near = play(fps, ['KeyW'], [])
    const far = play(fps, ['KeyS'], [])
    assert.equal(near.burns.length, 1)
    assert.equal(far.burns.length, 1)
    assert.ok(near.burns[0] >= 8, 'во время предупреждения попаданий нет')
    assert.ok(far.burns[0] > near.burns[0] + 0.3, 'нижний ряд волна накрывает позже')
    assert.ok(far.shots >= 5, 'автострельба продолжается')
  }
})

test('из каждого угла можно добежать до неподвижного просвета по стрелкам или WASD', () => {
  for (const fps of [20, 30, 60, 120]) {
    for (const start of corners) {
      const dodge = start[0] === 'KeyA' ? 'ArrowRight' : 'KeyA'
      assert.equal(play(fps, start, []).burns.length, 1)
      assert.deepEqual(play(fps, start, [dodge]).burns, [])
    }
  }
})

function frame(phase, fps, pressed = [], hit = () => {}) {
  const key = code => pressed.includes(code)
  return phase.update(1 / fps, { down: key, pressed: key }, hit)
}

test('рывок как на первой полке — оба Shift, двойное нажатие, восстановление', () => {
  for (const [first, second] of [['KeyA', 'ArrowLeft'], ['ArrowDown', 'KeyS'], ['KeyW', 'KeyW']]) {
    const phase = createPhase()
    assert.equal(frame(phase, 60, [first]), undefined)
    for (let i = 0; i < 10; i++) frame(phase, 60)
    assert.equal(frame(phase, 60, [second]), 'dash')
    for (let i = 0; i < 20; i++) frame(phase, 60)
    assert.equal(frame(phase, 60, ['ShiftLeft']), undefined)
    for (let i = 0; i < 25; i++) frame(phase, 60)
    assert.equal(frame(phase, 60, ['ShiftRight']), 'dash')
  }
})

test('смена направления и повтор после паузы не запускают рывок', () => {
  const phase = createPhase()
  frame(phase, 60, ['KeyD'])
  assert.equal(frame(phase, 60, ['ArrowLeft']), undefined)
  for (let i = 0; i < 16; i++) frame(phase, 60)
  assert.equal(frame(phase, 60, ['KeyA']), undefined)
})

test('один короткий рывок в просвет спасает, рывок в другую сторону — нет', () => {
  for (const fps of [20, 30, 60, 120]) {
    for (const direction of ['KeyA', 'KeyD']) {
      const phase = createPhase()
      let burns = 0
      for (let i = 0; i < fps * 9; i++) {
        const keys = i === fps * 7 ? [direction, 'ShiftLeft'] : []
        const action = frame(phase, fps, keys, target => {
          if (i >= fps * 7 && target === 'player') burns++
        })
        if (keys.length) assert.equal(action, 'dash')
      }
      assert.equal(burns, direction === 'KeyA' ? 0 : 1)
    }
  }
})

function record(fps, direction = () => null) {
  const phase = createPhase()
  const burns = []
  let shots = 0
  for (let i = 0; i < 24 * fps; i++) {
    const t = i / fps
    const held = direction(t)
    const down = key => Array.isArray(held) ? held.includes(key) : key === held
    phase.update(1 / fps, { down, pressed: () => false }, (target, amount) => {
      if (target === 'boss') {
        assert.equal(amount, 0.25)
        shots++
      } else burns.push({ t, amount })
    })
  }
  return { burns, shots }
}

test('ведро падает в отмеченную точку, повторный бросок снова целится в игрока', () => {
  for (const fps of [20, 30, 60, 120]) {
    const buckets = result => result.burns.filter(h => h.t >= 3.3 && h.t < 6.8)
    const still = buckets(record(fps))
    assert.deepEqual(still.map(h => h.amount), [4.9, 4.9])
    assert.ok(Math.abs(still[0].t - 4.25) < 0.06)
    assert.ok(Math.abs(still[1].t - 5.85) < 0.06)
    const step = buckets(record(fps, t => t >= 3.55 && t < 4.05 ? 'KeyD' : null))
    assert.deepEqual(step, still.slice(1))
  }
})

test('на поперечный налёт можно ответить шагом вверх или вниз, стоящего задевает один раз', () => {
  for (const fps of [20, 30, 60, 120]) {
    const rush = result => result.burns.filter(h => h.t >= 8.95 && h.t < 11.6)
    const idle = rush(record(fps))
    assert.equal(idle.length, 1)
    assert.equal(idle[0].amount, 5.9)
    assert.ok(idle[0].t > 10.1 && idle[0].t < 10.9)
    for (const [start, escape] of [['KeyW', 'KeyS'], ['KeyS', 'ArrowUp']]) {
      const result = record(fps, t => t < 1 ? start : t >= 9.3 && t < 9.8 ? escape : null)
      assert.deepEqual(rush(result), [])
    }
  }
})

test('по краям и во всех четырёх углах достают автострельба и все атаки деда', () => {
  for (const fps of [20, 30, 60, 120]) {
    for (const keys of [...corners, ['KeyA'], ['KeyD']]) {
      const { shots, burns } = record(fps, () => keys)
      assert.ok(shots >= 63 && shots <= 67)
      assert.ok(burns.some(h => h.t > 12 && h.amount === 3.6), 'повторный веер')
      assert.equal(burns.filter(h => h.amount === 4.9).length, 4, 'вёдра')
      assert.equal(burns.filter(h => h.amount === 5.9).length, 2, 'налёты')
      const waves = burns.filter(h => h.amount === 3.4)
      assert.equal(waves.length, 2)
      assert.ok(waves[0].t >= 8 && waves[1].t >= 20, 'пар не обжигает на предупреждении')
    }
  }
})

test('вторая полка без предметов длится 40–55 секунд, уклонения экономят жар', () => {
  function run(fps, dodge, initial = 0) {
    const battle = createBattle({ phase: 2 })
    battle.player = initial
    const game = createPhase()
    let i = 0
    while (battle.phase === 2 && !battle.result && i < fps * 56) {
      const direction = i / fps % 3 < 1.5 ? 'KeyD' : 'KeyA'
      const hits = []
      const input = { down: key => dodge && key === direction, pressed: () => false }
      game.update(1 / fps, input, (target, amount) => hits.push({ target, amount }))
      stepBattle(battle, 1 / fps, hits)
      i++
    }
    return { ...battle, seconds: i / fps }
  }
  for (const fps of [20, 30, 60, 120]) {
    const still = run(fps, false), moving = run(fps, true)
    // Под всеми ударами герой перегревается даже со стартовых 0%.
    assert.equal(still.result, 'defeat')
    assert.equal(still.phase, 2)
    assert.equal(moving.phase, 3)
    assert.ok(moving.seconds >= 40 && moving.seconds <= 55)
    assert.ok(still.player - moving.player >= 20, 'движение должно заметно снижать нагрев')
    assert.ok(run(fps, false, 28).seconds < still.seconds)
    const escaped = run(fps, true, 28)
    assert.equal(escaped.phase, 3)
    assert.ok(escaped.player >= 70 && escaped.player < 80)
  }
})

test('дед меняет фланги, выпускает веер из точки замаха и сам пересекает полок', () => {
  const boss = createBoss()
  const hero = { x: 480, y: 380, radius: 13, dashLength: 168 }
  const drops = [], throws = [], sweeps = []
  for (let i = 0; i < 24 * 60; i++) {
    const count = drops.length
    const { x, y } = boss
    updateBoss(boss, 1 / 60, hero, drops, () => true)
    assert.ok(Math.hypot(boss.x - x, boss.y - y) < 30, 'без телепортации')
    const a = boss.attack
    if (drops.length > count) {
      throws.push(boss.x)
      assert.equal(a.kind, 'fan')
      assert.equal(drops[count].x, a.x)
      assert.equal(drops[count].y, a.y)
      assert.equal(Math.sign(a.x - boss.x), Math.sign(hero.x - boss.x))
    }
    if (a?.kind === 'rush' && a.age >= a.warning && a.age < a.warning + a.crossing) {
      if (sweeps.at(-1)?.attack !== a) sweeps.push({ attack: a, start: boss.x })
      sweeps.at(-1).end = boss.x
    }
  }
  assert.ok(throws[0] < hero.x && throws[1] > hero.x)
  assert.equal(sweeps.length, 2)
  assert.ok(sweeps[0].end - sweeps[0].start > 600)
  assert.ok(sweeps[1].start - sweeps[1].end > 600)
})
