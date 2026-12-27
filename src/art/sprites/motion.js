// Покадровый бег. Колено, пятка и подъём носка одной ноги.
// Вторая повторяет те же позы через полцикла. Отрицательный Y — вверх.
const stride = [
  [ 11,-17, 15, -3,-1], [ 11,-15, 10, -3, 0],
  [  9,-14,  5, -3, 0], [  7,-14,  0, -3, 0],
  [  3,-14, -5, -3, 0], [ -2,-14,-10, -3, 0],
  [ -7,-15,-15, -4, 1], [-10,-16,-19, -6, 2],
  [-10,-16,-21, -9, 3], [ -8,-16,-20,-13, 3],
  [ -5,-16,-17,-17, 3], [  0,-16,-12,-19, 3],
  [  6,-18, -6,-17, 3], [ 11,-20,  1,-14, 2],
  [ 14,-21,  8,-11, 0], [ 14,-19, 14, -7,-1],
]
const sink = [0, 2, 3, 3, 2, 1, 0, -1]
const pump = [-8,-8,-6,-4,-1,2,5,7,8,8,6,4,1,-2,-5,-7]

export function pose({
  time = 0, boss, walk = 0, strideFrame = 0, forward = 1, seated, dash = 0,
  hurt = 0, charge = 0, swing = 0, lift = 0, rush, dashDir = 1,
}) {
  const step = Math.floor(strideFrame) & 15
  const breath = Math.round(Math.sin(time * (boss ? 3.5 : 4.2)))
  // В дуэли счётчик уходит ниже нуля между ударами.
  const flinch = Math.max(0, Math.min(1, hurt * 4))
  const crouch = Math.round(3 * charge + (rush ? charge * 3 : 0))
  const run = walk && !seated && !dash && !lift
  const lunge = Math.sin(Math.min(dash / .22, 1) * Math.PI)
  const backward = dash && dashDir < 0
  // Дед глубже садится на опорную ногу и меньше выносит плечи.
  const bounce = sink[step % 8] + (boss && sink[step % 8] > 1 ? 1 : 0)
  const drop = seated ? 9 : dash ? 5 + Math.round(3*lunge) : lift ? 2 : run ? bounce : crouch
  const hip = (boss ? -26 : -28) + drop
  const back = boss ? -13 : -9
  let near = [back, -14, back-3, -3, 0]
  let far = [boss ? 14 : 11, -15, boss ? 12 : 9, -3, 0]
  if (seated) {
    near = [-7,-14,-9,-3,0]
    far = [12,-14,10,-3,0]
  } else if (dash) {
    near = backward ? [-9,-13,-13,-3,0] : [-13,-12,-19-Math.round(6*lunge),-5,2]
    far = backward ? [11,-13,19,-4,1] : [13,-15,11,-3,0]
  } else if (lift) {
    const tuck = Math.round(8*Math.min(1, lift / (boss ? 56 : 112)))
    near = [-7,-14-tuck/2,-14,-5-tuck,2]
    far = [14,-15-tuck,10,-4-tuck,1]
  } else if (run) {
    near = stride[step]
    far = stride[(step+8)%16]
  }
  const tilt = forward > 0 ? (boss ? 3 : 6) : -2
  const lean = dash ? (backward ? -6 : 8 + 5*lunge) : run ? tilt : 1
  const dx = Math.round(lean + (boss ? 1 : 0) + swing*3 - charge*2 - flinch*4)
  const dy = hip - (boss ? 16 : 17) + (run || seated ? 0 : breath) + (dash ? 5 : 0)
  return { hip, dx, dy, near, far, pump: run ? pump[step] : 0, run, breath, backward }
}
