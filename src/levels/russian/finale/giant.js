import { clamp } from './fight.js'
import { faceStage } from '../../../art/face-stage.js'

const ink = '#210f23', deep = '#54172c', red = '#ad2332', scarlet = '#eb4331'
const skin = '#ff9560', hot = '#f35832', shade = '#ac3233', gold = '#ffbd41'
const linen = '#ffedbc', amber = '#ffbf78', ash = '#bc6961', light = '#fffbe1'

// Рисуем на отдельной сетке. У рук, головы и корпуса разные точки вращения.
function shape(c, fill, points, stroke = null, width = 2) {
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
  c.fillStyle = fill
  c.fill()
}

function box(c, fill, x, y, w, h) {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
}

function mirror(c, draw) {
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    draw(sign)
    c.restore()
  }
}

function robe(c, rage) {
  shape(c, deep, [-100,74,-96,44,-87,28,-68,17,-33,9,33,9,68,17,87,28,96,44,100,74], ink, 5)
  mirror(c, () => {
    shape(c, red, [32,13,66,18,84,30,92,49,76,39,81,48,58,36,52,59,24,71,34,39])
    shape(c, scarlet, [42,14,67,18,85,29,92,46,75,30,64,27,74,34,55,28])
    shape(c, gold, [48,14,68,18,86,29,89,37,82,30,64,20])
    shape(c, ink, [34,10,54,16,59,26,42,49,37,66,28,68,36,49,10,68,2,61,40,28])
    for (let i = 0; i < 3; i++) box(c, '#832238', 55 + i * 6, 49 + i * 3, 4, 2)
  })
  shape(c, '#812034', [-36,8,35,8,9,49,-13,62,-40,33], ink)
  shape(c, '#da5629', [-40,11,-26,10,15,48,6,60,-45,21], ink)
  shape(c, '#a82d2d', [-34,74,35,12,47,22,-16,78], ink, 3)
  shape(c, rage ? '#ffcb55' : '#e88a42', [-30,73,36,15,40,19,-22,75])
}

function face(c, { time, rage, hero, attack: a }, recoil, exhausted, heat, jaw = 0) {
  const breath = a.kind === 'furnace' && a.age >= a.windup - .32 && a.age < a.open
  const grimace = recoil > .18 || exhausted
  const iris = Math.round((hero.x - 480) / 145)
  const boiling = faceStage(heat) === 5
  const strain = clamp((heat - 200/3) / (90 - 200/3), 0, 1)
  // Войлочная шапка с петлёй и кокардой.
  shape(c, scarlet, [-5,-34,-6,-41,-3,-44,3,-44,6,-41,4,-34,1,-34,2,-41,-2,-41,-1,-34], ink)
  shape(c, linen, [-42,-11,-33,-18,-29,-28,-20,-34,-8,-37,13,-36,24,-32,31,-24,35,-17,42,-12,41,-6,-41,-6], ink, 3)
  shape(c, amber, [-40,-11,-30,-23,-25,-28,-28,-19,-23,-22,-30,-13,18,-14,16,-29,25,-16,22,-27,28,-23,37,-12,40,-8,-40,-7])
  shape(c, light, [-22,-24,-17,-32,-4,-35,8,-34,-6,-32,-16,-28])
  shape(c, ash, [-39,-9,-17,-14,2,-15,19,-14,37,-11,40,-7,0,-10,-39,-5])
  shape(c, red, [-42,-11,-29,-15,-12,-17,12,-17,29,-15,42,-11,43,-6,17,-10,-17,-10,-43,-6], ink)
  shape(c, gold, [-39,-10,-23,-14,-4,-15,22,-14,38,-10,20,-12,-20,-12])
  shape(c, red, [0,-34,3,-27,11,-26,5,-21,7,-14,0,-18,-7,-14,-5,-21,-11,-26,-3,-27], deep, 2)
  shape(c, boiling ? light : scarlet, [0,-33,2,-26,8,-25,1,-23,-5,-18,-4,-22,-8,-25,-2,-25])
  box(c, gold, -2,-26,3,2)
  if (!exhausted) {
    c.save()
    c.globalAlpha *= strain * (.72 + .28*Math.sin(time*10))
    shape(c, boiling ? '#fff79b' : gold, [0,-33,3,-26,10,-25,4,-21,6,-15,0,-19,-6,-15,-4,-21,-10,-25,-3,-26])
    c.restore()
  }

  // Обожжённые щёки, уши, глаза под массивными бровями.
  shape(c, boiling ? scarlet : hot, [-37,-6,-23,-10,23,-10,37,-6,35,15,20,27,0,32,-21,26,-35,16], ink, 3)
  mirror(c, side => {
    shape(c, shade, [32,1,39,-3,45,0,46,7,40,13,34,11], ink, 3)
    shape(c, skin, [38,1,42,0,45,3,43,7,42,4,39,4,37,8])
    shape(c, deep, [29,-7,38,-6,34,12,30,9,28,3])
    shape(c, boiling ? hot : skin, [3,-7,24,-9,27,2,31,6,25,11,19,8,9,12,3,7])
    shape(c, boiling ? deep : shade, [5,3,11,4,20,0,29,2,23,7+strain*2,16,6+strain*2,10,9])
    shape(c, ink, [3,4,7,-3,22,-7,28,-5,25,2,19,6,10,6])
    if (!grimace) {
      const glow = a.age >= a.windup - .3 && a.age < a.open
      shape(c, rage ? '#ff3a21' : gold, [7,3,23,-4,22,1,18,4,10,5])
      if (glow) box(c, '#ffdb4b80', 7,0,33,2)
      shape(c, light, [8,3,22,-2,17,3,11,4])
      if (!glow) box(c, red, 14 + iris * side,0,3,4)
    } else {
      shape(c, hot, [6,4,18,-2,27,1,16,1])
    }
    shape(c, linen, [2,-3,18,-11,29,-11,25,-8,31,-9,27,-4,16,-2+strain,5,3+2*strain], ink, 2)
    shape(c, ash, [5,1,25,-6,20,-3,5,4])
    shape(c, deep, [1,-3,2,-8,6,-9,3,-7])
    if (boiling && !grimace) {
      // Искры вырываются из глаз синхронно с портретом в диалоге.
      for (let i = 0; i < 16; i++) {
        const y = Math.round(1 - i*.55 + Math.sin(i*.68-time*13) * i*.19)
        box(c, i<10 ? '#ff451f' : '#e5362288', 17+i*2, y-1, 3, 3)
        box(c, i<5 ? light : gold, 16+i*2, y, 3, 1)
      }
    }
    box(c, amber, 24,5,4,2)
    box(c, red, 26,8,3,1)
    // Капли поочерёдно стекают из-под шапки к усам.
    const drop = (time*13 + side*6 + 13) % 23
    if (drop < 12 + strain*4) {
      const y = Math.round(drop)-5
      box(c, deep, 31,y,3,4)
      box(c, light, 31,y-1,2,4)
    }
  })
  // Борода отстаёт от лица на один взмах.
  c.save()
  c.translate(0, jaw + Math.round(Math.sin(time * 6) + (breath ? 3 : strain * (1 + Math.sin(time*10)))))
  shape(c, ash, [-36,7,-29,12,-18,11,0,15,18,11,29,12,36,7,37,19,33,17,32,28,28,25,24,35,19,32,14,39,10,36,1,45,-8,39,-13,41,-21,33,-25,35,-31,25,-33,26,-37,16,-35,17], ink, 3)
  shape(c, amber, [-35,10,-31,14,-17,12,0,17,18,12,34,11,34,18,29,16,27,26,22,22,21,31,16,28,11,35,9,31,1,41,-3,37,-4,33,-8,36,-16,29,-16,34,-23,25,-25,30,-31,20,-33,20])
  shape(c, linen, [-29,16,-15,12,7,19,26,13,25,21,19,20,14,29,14,23,6,32,3,29,-1,37,-4,28,-6,32,-14,22,-13,28,-22,21,-25,24])
  const lip = breath ? 29 : 22 + jaw
  shape(c, ink, [-16,16,-10,12,10,12,16,16,9,lip,0,lip+2,-9,lip])
  if (breath) box(c, gold, -7,19,14,7)
  else if (!grimace) {
    shape(c, light, [-13,20,-6,15,7,15,13,20,8,21,0,19,-9,21])
    for (const x of [-7,0,7]) box(c, ash,x,17,1,3)
    if (jaw) box(c, scarlet, -6,lip-2,12,3)
  }
  else box(c, '#ff7958',-7,20,13,2)
  c.restore()
  mirror(c, () => {
    shape(c, linen, [0,9,9,8,24,13,31,12,36,8,34,15,29,20,21,21,12,18,0,14], deep, 2)
    shape(c, amber, [4,13,21,17,29,17,34,13,30,18,24,20,17,19])
    shape(c, light, [6,9,14,10,23,14,29,14,25,16,12,13])
  })
  shape(c, scarlet, [-8,6,-3,1,3,1,8,6,8,10,4,13,-5,13,-9,10], deep)
  shape(c, skin, [-7,6,-3,2,3,2,6,6,4,9,-6,9])
  box(c, linen,-4,4,5,2)
}

export function drawGiantPortrait(c, state, heat, jaw) {
  c.translate(30, 30 - Math.round(jaw / 2))
  c.scale(.72, .72)
  c.lineJoin = 'bevel'
  face(c, state, 0, false, heat, jaw)
}

function fist(c, lit) {
  shape(c, shade, [-14,-12,-7,-19,9,-17,17,-9,20,3,16,15,9,20,-10,20,-18,11,-21,0], ink, 3)
  shape(c, hot, [-13,-12,11,-12,17,-4,15,6,7,14,-8,14,-16,6])
  for (let i = 0; i < 4; i++) {
    const x = -19 + i * 9, y = [-9,-15,-17,-14][i]
    shape(c, skin, [x,y+3,x+3,y,x+8,y,x+10,y+3,x+9,4,x+6,7,x+1,5], deep, 2)
    shape(c, hot, [x+1,0,x+6,-2,x+8,y+3,x+9,2,x+6,5,x+1,4])
    box(c, lit ? light : amber,x+2,y+2,5,3)
    box(c, scarlet,x+2,y+8,4,1)
  }
  shape(c, hot, [18,0,11,-2,1,0,-5,5,-3,11,7,11,13,16,18,13,21,9], deep, 2)
  shape(c, skin, [17,1,10,0,1,1,-4,5,-2,8,7,7,13,11,17,9])
  box(c, amber,0,3,6,3)
  if (lit) {
    shape(c, gold, [-20,4,-13,12,-6,15,8,15,17,11,11,18,-10,18,-17,13])
    box(c, light,-8,16,15,2)
  }
}

function ease(value) {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

// Плечо разворачивается за кулаком, локоть остаётся снаружи силуэта.
// Из глубины кадра рука идёт по дуге и на замахе оставляет лицо открытым.
function handPose(side, a, time) {
  const hit = a.kind === 'wave' || (a.kind === 'slam' && side === a.dir)
    || (a.kind === 'sweep' && side === -a.dir)
  const restX = 480 + side * 238
  const restY = 254 + Math.sin(time * 4 + side) * 8
  const t = a.age - a.windup
  const lift = hit ? ease(a.age / (a.windup - .21)) : 0
  const release = ease((t - .13) / .46)
  const down = clamp(1 + t / .21, 0, 1) ** 2
  const reach = lift * (1 - release)
  const up = reach * (1 - down)
  const blow = reach * down
  const target = a.kind === 'slam' ? a.x : 480 + side * (a.kind === 'sweep' ? 386 : 337)
  const windX = clamp(target, side < 0 ? 140 : 672, side < 0 ? 288 : 820)
  const x = restX + up * (windX - restX) + blow * (target - restX)
  const y = restY + up * (148 - restY) + blow * (326 - restY)
  return {
    x: x / 3, y: y / 3, up, blow, size: 1.16 + .16 * up + .34 * blow,
    rotation: -.19 + .48 * up - .09 * blow + Math.sin(time * 3) * .04,
  }
}

// Два коротких рукава сходятся на сгибе. Манжета следует за предплечьем.
function sleeve(c, ax, ay, bx, by, cuff) {
  const d = Math.hypot(bx - ax, by - ay)
  c.save()
  c.translate(ax, ay)
  c.rotate(Math.atan2(by - ay, bx - ax))
  shape(c, deep, [-10,-12,-3,-18,d-4,-17,d+8,-10,d+9,8,d,17,0,18,-11,10], ink, 4)
  shape(c, red, [-9,-10,1,-17,d-3,-15,d+5,-7,d,7,4,4,-7,6])
  shape(c, scarlet, [-7,-10,0,-16,d-3,-14,d-8,-9,7,-10])
  shape(c, '#822036', [0,5,12,-2,7,6,d,2,d,10,2,10])
  if (cuff) {
    box(c, ink, d-29,-19,15,38)
    box(c, gold, d-27,-17,10,34)
    box(c, hot, d-24,-17,5,34)
    box(c, amber, d-27,-13,3,8)
  }
  c.restore()
}

function arm(c, side, hand, x, y) {
  const { up, blow } = hand
  const shoulderX = x + side * (62 - 5 * blow)
  const shoulderY = y + 34 - 6 * up + 6 * blow
  const elbowX = shoulderX + side * 39 + (hand.x - shoulderX) * (.23 + .37 * blow)
  const elbowY = shoulderY + 22 - up * 24 + blow * 2
  sleeve(c, shoulderX, shoulderY, elbowX, elbowY, false)
  sleeve(c, elbowX, elbowY, hand.x, hand.y, true)
  c.save()
  c.translate(Math.round(hand.x), Math.round(hand.y))
  c.scale(-side * hand.size, hand.size)
  c.rotate(hand.rotation)
  fist(c, up + blow > .3)
  c.restore()
}

let sprite
export function drawGiant(ctx, state, heat, fall = 0) {
  if (!sprite) {
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 160
    sprite = canvas.getContext('2d')
  }
  const c = sprite
  c.clearRect(0,0,320,160)
  c.lineJoin = 'bevel'
  const { time, rage, hero, attack: a, strike } = state
  const recoil = strike && !strike.miss ? Math.max(0, 1 - strike.age / .4) ** 2 * (strike.kind === 'light' ? .24 : 1) : 0
  const idle = Math.sin(time * 3.6)
  const focus = Math.round((hero.x - 480) / 30)
  const left = handPose(-1, a, time), right = handPose(1, a, time)
  const twist = right.up - left.up + (right.blow - left.blow) * .6
  const x = 160 + Math.round(focus * .46 + Math.sin(time * 1.8) * 3 + twist * 9)
  const y = 59 + Math.round(2 * idle - 6 * recoil + 28 * (1 - Math.min(1, time * 2.7)) ** 2)
  c.save()
  c.translate(0, Math.floor(111 * fall ** 2))
  c.save()
  c.translate(x, y)
  c.rotate(twist * .072)
  robe(c, rage)
  c.restore()
  c.save()
  c.translate(x + Math.round(focus * .5), y)
  c.rotate(-twist * .063 + .032 * idle + .17 * recoil * Math.sign(480 - hero.x) + fall * .42)
  face(c, state, recoil, fall > 0, heat)
  c.restore()
  arm(c, -1, left, x, y)
  arm(c, 1, right, x, y)
  c.restore()
  ctx.drawImage(c.canvas,0,0,960,480)
}
