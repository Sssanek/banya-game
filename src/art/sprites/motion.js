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

const mix = (a,b,t) => a + (b-a)*t
const clamp = x => Math.max(0, Math.min(1, x))

export function horizontal(input) {
  return Number(input.down('KeyD') || input.down('ArrowRight')) -
    Number(input.down('KeyA') || input.down('ArrowLeft'))
}

// Направление взгляда не меняет боевой прицел. Фаза шага растёт от пути,
// поэтому на повороте не перескакивает на другой кадр и не крутится у стены.
export function followSteps(actor, facing = 1) {
  const m = actor.motion = { facing, strideFrame:0, walk:0, turn:0, flow:0, land:0 }
  let x = actor.x, y = actor.y, height = 0, cloth = 0
  return (dt, direction, scale = 1) => {
    if (dt <= 0) return
    const dx = actor.x - x, dy = y == null ? 0 : actor.y - y
    const next = direction || m.facing
    const lift = actor.h ?? actor.lift ?? 0
    const distance = Math.hypot(dx,dy)
    const speed = distance / dt
    if (next !== m.facing) {
      m.facing = next
      m.turn = 1
    } else m.turn = Math.max(0, m.turn - dt/.16)
    m.land = height > 0 && !lift ? 1 : Math.max(0, m.land - dt/.15)
    const moving = clamp(speed/210)
    if (!actor.dash && !lift) m.strideFrame += distance / (10*scale)
    m.walk = mix(m.walk, moving, 1-Math.exp(-dt*(moving ? 26 : 17)))
    // Инерция пояса в мировых координатах. Разворот сначала гасит вынос,
    // затем развевает ткань за новым направлением движения.
    const wind = Math.max(-1.6, Math.min(1.6, dx / dt / 300))
    cloth = mix(cloth, wind, 1-Math.exp(-dt*13))
    m.flow = cloth * m.facing
    x = actor.x
    y = actor.y
    height = lift
  }
}

export function pose({
  time = 0, boss, walk = 0, strideFrame = 0, seated, dash = 0,
  hurt = 0, charge = 0, swing = 0, lift = 0, rush,
  turn = 0, land = 0, flow = walk,
}) {
  const step = Math.floor(strideFrame)
  const fraction = strideFrame - step
  const sample = (curve, offset = 0) => {
    const i = (step + offset) & (curve.length - 1)
    return mix(curve[i], curve[(i+1)%curve.length], fraction)
  }
  const breath = Math.sin(time*(boss ? 3.5 : 4.2) + (boss ? .8 : 0))
  const flinch = clamp(hurt * 4)
  const crouch = charge * (rush ? 6 : 3)
  const run = seated || dash || lift ? 0 : clamp(walk)
  const lunge = Math.sin(clamp(dash / .22)*Math.PI)
  const bounce = sample(sink) * (boss ? 1.28 : 1)
  const bend = Math.sin(land*Math.PI)*4 + turn*2.7
  let drop = mix(crouch, bounce, run) + bend
  if (seated) drop = 9
  else if (dash) drop = 5 + 3*lunge
  else if (lift) drop = 2
  const hip = (boss ? -26 : -28) + drop
  const back = boss ? -13 : -9
  const leg = (rest, offset) => {
    const a = stride[(step+offset)&15], b = stride[(step+offset+1)&15]
    return rest.map((n,i) => mix(n, mix(a[i],b[i],fraction),run))
  }
  let near = leg([back,-14,back-3,-3,0],0)
  let far = leg([boss ? 14 : 11,-15,boss ? 12 : 9,-3,0],8)
  if (seated) {
    near = [-7,-14,-9,-3,0]
    far = [12,-14,10,-3,0]
  } else if (dash) {
    near = [-13,-12,-19-6*lunge,-5,2]
    far = [13,-15,11,-3,0]
  } else if (lift) {
    const tuck = 8*clamp(lift/(boss ? 56 : 112))
    near = [-7,-14-tuck/2,-14,-5-tuck,2]
    far = [14,-15-tuck,10,-4-tuck,1]
  }
  const pumpArm = run * sample(pump)
  const lean = dash ? 8 + 5*lunge : 1 + run*(boss ? 3 : 6) - 5*turn
  const dx = lean + (boss ? 1 : 0) + swing*3 - charge*2 - flinch*4 + pumpArm*.18
  const dy = hip - (boss ? 16 : 17) + (1-run)*breath*1.35 + (dash ? 5 : 0)
  const nod = run*(sample(sink,-1)*.52 - bounce) + breath*.45 - flinch + bend*.28
  const wrist = run * sample(pump,-1) / 8
  const wind = Math.max(0, flow)
  return { hip, dx, dy, near, far, pump:pumpArm, run, breath, nod, wrist, wind }
}
