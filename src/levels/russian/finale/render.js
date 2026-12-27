import { drawBather } from '../../../art/bather.js'
import { drawImpact } from '../duel/impact.js'
import { drawInferno, drawDeck, drawEmbers } from './inferno.js'
import { drawGiant, drawGiantPortrait } from './giant.js'
import { clamp, inZone, inReach, reach, sweepX } from './fight.js'

const floor = 413, mint = '#6fffe1', ink = '#1b1023', gold = '#ffcd52', cream = '#fff6c9'
const snap = x => Math.round(x / 3) * 3

function rect(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

// В репликах те же лица, что на арене. Огонь и взгляд деда живут по времени боя.
export function drawFinalPortrait(c, state, { boss, heat, hat, time, talking }) {
  const jaw = talking ? [0, 2, 4, 1, 3][Math.floor(time * 12) % 5] : 0
  c.save()
  c.beginPath()
  c.rect(0, 0, 60, 64)
  c.clip()
  rect(c, boss ? '#64152a' : '#123540', 0, 0, 60, 64)
  for (let i = 0; i < 12; i++) {
    const h = 11 + 6*Math.sin(state.time*9+i*3) + 4*Math.sin(state.time*13+i)
    rect(c, '#ce3024', 5*i, 64-h, 5, 24)
    rect(c, '#ff9a3d', 5*i, 70-h, 5, 24)
    rect(c, gold, 5*i, 56-(i*17+state.time*22)%52, 1, 2)
  }
  if (boss) drawGiantPortrait(c, state, heat, jaw)
  else drawBather(c, 23, 145 - Math.round(jaw/2), {
    time:state.time, heat, hat, focused:true, portrait:true, jaw,
    broom:false, shadow:false, hurt:state.hero.hurt,
  })
  c.restore()
}

function label(c, text, x, y, color, size = 16) {
  c.font = size + 'px "Press Start 2P", monospace'
  c.textAlign = 'center'
  c.strokeStyle = ink
  c.lineWidth = 6
  c.lineJoin = 'bevel'
  c.strokeText(text, x, y)
  c.fillStyle = color
  c.fillText(text, x, y)
}

// Отметки на досках совпадают с границами урона. Штриховка читается и без цвета.
function strip(c, x, w, progress, safe = false) {
  const color = safe ? mint : '#ff5935'
  const fill = safe ? '#104841' : '#651121'
  rect(c, ink, x, 384, w, 49)
  rect(c, fill, x+2, 388, w-4, 41)
  rect(c, color, x, 384, w, 5)
  rect(c, color, x, 427, w, 5)
  if (safe) {
    for (const side of [-1, 1]) {
      const edge = side === 1 ? x : x + w
      rect(c, color, edge-2, 341, 4, 86)
      for (let j = 0; j < 5; j++) rect(c, color, edge + (7 + j*4) * side, 396+j*3, 4, 28-j*6)
    }
  } else {
    for (let start = x + 3; start < x + w - 24; start += 32) {
      for (let j = 0; j < 6; j++) rect(c, '#ef3d2f', start + j*3, 420-j*6, 9, 6)
    }
    rect(c, gold, x, 384, w * progress, 5)
    rect(c, cream, x + w * progress - 3, 382, 6, 9)
  }
}

function fire(c, x, w, height, time) {
  const frame = Math.floor(time * 28)
  for (let i = 0; i < w; i += 6) {
    const v = Math.sin(i/11 + frame*.7) * .13 + Math.cos(i/28 - frame*.5) * .23
    for (const [layer, color] of ['#e41a29','#ff6922','#ffbe27','#fff5ac'].entries()) {
      const h = Math.max(0, snap(height * (.85 + v - layer * .17)))
      rect(c, color, x+i, 420-h, Math.min(w-i,7), h)
    }
  }
}

// Вал идёт по доскам от точки удара. Его передняя кромка совпадает с коллизией.
function fireRoll(c, a, time) {
  const pulse = Math.floor(time * 24)
  c.save()
  c.translate(snap(sweepX(a)),floor)
  c.scale(a.dir,1)
  for (let k = 0; k < 4; k++) {
    const color = ['#64132b','#ff3923','#ff9d18','#fff58b'][k]
    for (let i = -108; i <= 84; i += 6) {
      const arc = 1 - ((i-18)/76) ** 2
      const lick = Math.sin(i*.15 - pulse) * .1
      const rise = arc > 0 ? Math.sqrt(arc) : 0
      const h = snap((rise * 84 + 23 + lick * 80) * (1 - k * .21))
      const tail = (1 - rise) * 23
      rect(c,color,i, -h + k*4, 7, h)
      if (i < 24 && h > 45) rect(c,color,i - tail*2,-h + k*4,tail*2+6,9)
    }
  }
  for (let j = 0; j < 13; j++) {
    const u = (pulse*.085 + j*.37)%1
    rect(c,j%2 ? gold : '#ff5e1f',-32-134*u,-16-(j%5)*19-31*u,12*(1-u)+4,5)
  }
  c.restore()
}

function danger(c, { attack: a, time }) {
  if (a.age >= a.open) return
  const t = a.age - a.windup, p = Math.min(1, a.age / a.windup)
  const active = t >= 0
  if (a.kind === 'slam') {
    const left = a.x - a.radius
    strip(c, left, a.radius * 2, p)
    for (const side of [-1,1]) {
      const x = a.x + side * a.radius
      for (let i = 0; i < 5; i++) rect(c, gold, x-2, 310+16*i, 5, 10)
    }
    if (active) fire(c, left, a.radius * 2, 125, time)
    else if (t > -.21) {
      for (let i = -4; i <= 4; i++) rect(c, '#ffe477ba',a.x + i * 20,140,6,100 + Math.sin(i*3)*45)
    }
  }
  if (a.kind === 'wave') {
    strip(c, 0, 960, p)
    if (active) fire(c, 0, 960, 68, time)
    else if (t > -.5) {
      for (let i = 0; i < 24; i++) {
        const x = i * 40 + 16
        rect(c, gold, x, 375 - 12*Math.cos(i + time*18), 6, 12)
      }
    }
  }
  if (a.kind === 'furnace') {
    const left = a.x - a.radius, right = a.x + a.radius
    strip(c,0,left,p)
    strip(c,right,960-right,p)
    strip(c,left,2*a.radius,p,true)
    if (active) {
      for (const [start, w] of [[0,left],[right,960-right]]) {
        for (let i = 0; i < 40; i++) {
          const r = i/40
          const x = snap(480 + (start-480)*r)
          const width = snap(w*r + Math.sin(i*4 + time*95)*9 + 19)
          rect(c,'#ff4a19',x-12,226+i*4,width+18,5)
          rect(c,'#ffac15',x,226+i*4,width-6,5)
          rect(c,'#fff494',x+width*.15,226+i*4,width*.5,5)
        }
        fire(c,start,w,124,time)
      }
    }
  }
  if (a.kind === 'sweep') {
    if (active) {
      fireRoll(c,a,time)
    } else {
      const dir = a.dir
      for (let j = 0; j < 7; j++) {
        const px = 480 + dir * (j*84 - 476 + time*370%84)
        for (let i = -3; i <= 3; i++) rect(c, '#ffb936', px + dir*(3-Math.abs(i))*5, 362 + i*5, 12,5)
      }
    }
  }
}

function prompt(c, { attack:a, hero, strike }) {
  const tooFar = !inReach(hero.x)
  const approach = hero.x < 480 ? 'D  БЛИЖЕ!' : 'A  БЛИЖЕ!'
  const t = a.windup - a.age
  let text, color = gold, fraction = 0
  if (a.answered || a.hit) {
    if (!tooFar || !strike?.miss) return
    text = approach
  } else if (a.ready) {
    text = tooFar ? approach : 'ПРОБЕЛ  КОНТРА!'
    color = mint
    fraction = (a.duration-a.age)/(a.duration-a.open)
  } else if (a.kind === 'wave') {
    if (hero.h > 54) return
    text = t > .51 ? 'ОГНЕННЫЙ ПОЛ!' : 'W  ПРЫГАЙ!'
  } else if (a.kind === 'sweep') {
    const dist = (hero.x-sweepX(a))*a.dir
    if (dist < -70 || hero.dash || hero.h > 96) return
    text = dist < 480 ? 'SHIFT  РЫВОК!' : a.dir > 0 ? 'ОГОНЬ СЛЕВА!' : 'ОГОНЬ СПРАВА!'
  } else if (a.kind === 'slam') {
    if (!inZone(a, hero.x)) {
      if (!tooFar || !strike?.miss || inZone(a,480)) return
      text = approach
    } else text = a.dir < 0 ? 'D  ВПРАВО!' : 'A  ВЛЕВО!'
  } else {
    if (inZone(a, hero.x)) return
    text = hero.x < a.x ? 'D  В ПРОСВЕТ!' : 'A  В ПРОСВЕТ!'
  }
  const w = 16 * text.length + 28
  const x = clamp(Math.round(hero.x), w/2+16, 944-w/2-16)
  const y = hero.h > 38 ? 376 : 281
  rect(c, ink, x-w/2, y-22,w,37)
  rect(c, color, x-w/2,y-22,5,37)
  rect(c, color, x+w/2-5,y-22,5,37)
  label(c,text,x,y+5,a.ready && a.age < a.open + .24 ? cream : color)
  if (a.ready) {
    rect(c,ink,x-w/2,y+13,w,9)
    rect(c,mint,x-w/2,y+13,w*fraction,6)
    const bonus = .24/(a.duration-a.open)
    if (fraction > 1-bonus) rect(c,gold,x+w*(.5-bonus),y+13,w*(fraction-1+bonus),6)
  }
}

function drawHero(c, state, hat, heat) {
  const { hero, time, trail, strike } = state
  const x = Math.round(hero.x), y = Math.round(floor - hero.h)
  const { facing } = hero.motion
  const aim = (x < 480 ? 1 : -1) * facing
  const swing = strike ? Math.max(0,1-strike.age/.31) : 0
  rect(c, '#160d1ca6',x-31,407,62,9)
  for (const e of trail) {
    c.globalAlpha = .43 * (1-e.age/.17)
    for (let i = 0; i < 4; i++) {
      const length = (i % 2 ? 35 : 52) * (1 - e.age/.17)
      rect(c, i % 2 ? mint : cream, e.x - hero.dir*16, floor-e.h-12-i*14, -hero.dir*length, 3)
    }
  }
  c.globalAlpha = 1
  drawBather(c, x, y, {
    ...hero.motion, hat, heat, flip:facing < 0, time, scale:.79, swing, aim, lift:hero.h,
    hurt:hero.hurt, shadow:false, dash:hero.dash, focused:true,
  })
  rect(c,ink,x-29,416,58,10)
  rect(c,hero.cooldown ? '#609bb6' : mint,x-26,419,52*(1-hero.cooldown/.73),4)
  // Зарубки на торце доски отмечают края дистанции удара.
  for (const side of [-1,1]) {
    const edge = 480 + side * reach
    const color = inReach(hero.x) ? '#b7d77d' : gold
    rect(c,ink,edge - 4,426,8,13)
    rect(c,color,edge - 2,428,4,9)
    rect(c,color,edge,434,-side * 15,3)
  }
}

function answer(c, { strike, impacts }) {
  if (strike?.miss && strike.age < .22) {
    const dir = strike.x < 480 ? 1 : -1
    c.save()
    c.globalAlpha = 1 - strike.age/.22
    for (let i = 0; i < 18; i++) {
      const u = i/17
      rect(c, i<11 ? '#80c645' : '#d6ff65',strike.x+dir*56*Math.sin(u*1.6),strike.y-54+u*57,5,7)
    }
    c.restore()
  } else if (strike && !strike.miss && strike.age < .29) {
    const { x, y, age, crit, kind } = strike
    const basic = kind === 'light'
    c.save()
    c.globalAlpha = (1-age/.29)**2
    for (let i = 0; i < 48; i++) {
      const t = i/48
      const px = snap(x + (480-x)*t)
      const py = snap(y + (194-y)*t - Math.sin(t*3.14)*47)
      const h = snap(4 + Math.sin(t*3.14)*(basic ? 5 : 18))
      rect(c,basic ? '#41954c' : crit ? '#f24779' : '#18aaab',px-h,py-h,h*2,h*2)
      rect(c,basic ? '#d6ff65' : crit ? gold : mint,px-h/2,py-h/2,h,h)
      if (!basic) rect(c,cream,px-5,py-4,11,8)
    }
    c.restore()
  }
  for (const fx of impacts) {
    drawImpact(c,fx)
    const hurt = fx.kind === 'hurt'
    const x = hurt ? clamp(fx.x,82,878) : 480 + fx.dir * 145
    const y = (hurt ? fx.y-50 : 216) - Math.round(fx.age * 110)
    c.globalAlpha = Math.min(1,(.55-fx.age)*8)
    label(c,'+'+fx.amount.toFixed(2).replace('.',',')+'%',x,y,hurt ? '#ff865b' : mint,18)
    c.globalAlpha = 1
  }
}

export function drawFinale(c, state, hat, heat = {}, ending = 0) {
  const { attack, time, rage, hero, strike } = state
  const t = time + ending
  const elapsed = attack.age - attack.windup
  const pound = elapsed >= 0 && ['slam','wave'].includes(attack.kind) ? Math.max(0,1-elapsed/.24) : 0
  const knock = strike && !strike.miss ? Math.max(0,1-strike.age/.28) * (strike.kind === 'light' ? .21 : 1) : 0
  const shake = ending ? 13*(1-ending) : Math.max(pound*6, knock*11, hero.hurt*21)
  c.save()
  c.imageSmoothingEnabled = false
  c.translate(480+snap(Math.sin(t*104)*shake),240+snap(Math.sin(t*78)*shake))
  const zoom = 1 + shake * .0037
  c.scale(zoom,zoom)
  c.translate(-480,-240)
  drawInferno(c,t,rage)
  drawGiant(c,state,heat.boss ?? (ending ? 100 : 200/3),ending)
  drawDeck(c,t,rage)
  if (!ending) danger(c,state)
  if (ending) {
    const landed = { ...hero, motion:{ ...hero.motion, walk:0, flow:0, turn:0, land:0 }, dash: 0, hurt: 0, h: Math.max(0, hero.h - 800 * ending ** 2) }
    drawHero(c,{ time:t, hero:landed, trail:[] },hat,heat.player)
  } else drawHero(c,state,hat,heat.player)
  drawEmbers(c,t,rage)
  if (ending) {
    for (let i = 0; i < 8; i++) {
      const age = ending - i*.095
      if (age >= 0) drawImpact(c, { x: 480+Math.sin(i*41)*177, y: 190+i*20, age, dir: i%2 ? -1 : 1, crit:true })
    }
  } else {
    answer(c,state)
    if (hero.hurt) rect(c,'rgba(255,33,13,' + hero.hurt*.7 + ')',0,0,960,480)
    prompt(c,state)
  }
  c.restore()
}
