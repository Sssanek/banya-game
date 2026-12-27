import test from 'node:test'
import assert from 'node:assert/strict'
import { pose, followSteps } from './motion.js'

test('Бег зациклен, опора меняется через восемь кадров в обе стороны', () => {
  for (const boss of [true, false]) {
    const run = strideFrame => pose({ boss, strideFrame, walk: 1 })
    const frames = new Set()
    for (let i = -16; i < 16; i++) {
      const current = run(i)
      frames.add(current.near.join(','))
      assert.deepEqual(current.near, run(i + 8).far)
      assert.deepEqual(current, run(i + 16))
    }
    assert.equal(frames.size, 16)
  }
})

test('После попадания поза восстанавливается, даже если таймер дуэли стал отрицательным', () => {
  const rest = pose({})
  assert.ok(pose({ hurt: .2 }).dx < rest.dx)
  assert.deepEqual(pose({ hurt: -60 }), rest)
})

test('В прыжке ноги поджаты, при рывке корпус ниже и наклонён по направлению движения', () => {
  const rest = pose({})
  const air = pose({ lift: 100, walk: 1 })
  assert.ok(air.near[3] < rest.near[3] && air.far[3] < rest.far[3])
  for (const dashDir of [-1, 1]) {
    const hero = { x: 200, dash: .11 }
    const step = followSteps(hero)
    hero.x += 12 * dashDir
    step(1/60, dashDir)
    const slide = pose({ ...hero.motion, dash: hero.dash })
    assert.ok(slide.hip > rest.hip)
    assert.ok(slide.dx * hero.motion.facing * dashDir > 0)
    assert.ok(slide.wind > 0)
  }
})

test('Поворот идёт за направлением ввода, направление удара от него не зависит', () => {
  const hero = { x: 100, dir: 1 }
  const step = followSteps(hero)
  for (const fps of [30, 60, 120]) {
    const dt = 1 / fps
    for (let i=0; i<fps/2; i++) {
      hero.x += 300 * dt
      step(dt, 1)
    }
    const before = hero.motion.strideFrame
    // При смене клавиши герой ещё скользит вперёд по инерции.
    hero.x += 1
    step(dt, -1)
    assert.equal(hero.motion.facing, -1)
    assert.equal(hero.dir, 1)
    for (let i=0; i<fps/2; i++) {
      hero.x -= 300 * dt
      step(dt, -1)
    }
    assert.ok(hero.motion.strideFrame > before)
    assert.ok(hero.motion.flow > .7)
    const stop = hero.motion.strideFrame
    for (let i=0; i<fps; i++) step(dt, 0)
    assert.equal(hero.motion.facing, -1)
    assert.equal(hero.motion.strideFrame, stop)
    assert.ok(hero.motion.flow < .01 && hero.motion.walk < .01)
  }
})

test('Пояс не уносит вбок при вертикальном рывке или у стены', () => {
  const hero = { x: 200, y: 380, dash: .15 }
  const step = followSteps(hero, -1)
  hero.y -= 12
  step(1/60, 0)
  assert.equal(hero.motion.facing, -1)
  assert.equal(pose({ ...hero.motion, dash: hero.dash }).wind, 0)
  step(1/60, -1)
  assert.equal(pose({ ...hero.motion, dash: hero.dash }).wind, 0)
})
