import test from 'node:test'
import assert from 'node:assert/strict'
import { pose } from './motion.js'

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
    const slide = pose({ dash: .11, dashDir, walk: 1 })
    assert.ok(slide.hip > rest.hip)
    assert.ok(slide.dx * dashDir > 0)
  }
})
