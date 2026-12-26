import assert from 'node:assert/strict'
import test from 'node:test'
import { createPhase } from './index.js'

// Пережидаем пять вееров и сравниваем уклонения от первой завесы.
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

test('из обоих дальних углов можно добежать до неподвижного просвета по стрелкам или WASD', () => {
  for (const fps of [20, 30, 60, 120]) {
    for (const [start, dodge] of [[['KeyA', 'KeyS'], 'ArrowRight'], [['KeyD', 'KeyS'], 'KeyA']]) {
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

test('после завесы дед снова бросает вееры, обе атаки сохраняют свой урон', () => {
  const phase = createPhase()
  const hits = []
  for (let i = 0; i < 18 * 60; i++) {
    frame(phase, 60, [], (target, amount) => {
      if (target === 'boss') assert.equal(amount, 0.23)
      else hits.push(amount)
    })
  }
  assert.deepEqual(hits, [...Array(5).fill(0.95), 0.9, ...Array(5).fill(0.95), 0.9])
})
