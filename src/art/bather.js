import { box, color, fill, ink, line, paint } from './sprites/pixels.js'
import { head } from './sprites/faces.js'
import { broom, ladle, pail } from './sprites/gear.js'
import { pose } from './sprites/motion.js'

const jade = {
  shade:color(0x14283b), dark:color(0x114353), base:color(0x127373),
  light:color(0x22b295), edge:color(0x72f4ba), rim:color(0xc5ffd1),
}
const ember = {
  shade:color(0x371831), dark:color(0x752234), base:color(0xc63624),
  light:color(0xfc6929), edge:color(0xffb637), rim:color(0xffeb93),
}
const skin = color(0xf3925a), tan = color(0xad4938), light = color(0xffcd86)
const sole = color(0xfbc681), gold = color(0xffbd3f), rust = color(0xbd4d2a)

function leg([kx, ky, x, y, tip], hip, cloth, near, boss) {
  const size = boss ? 8 : 6
  const side = near ? -4 : 4
  const mid = near ? skin : tan
  // Икра, обмотка и деревянная подошва. Носок отрывается последним.
  line(ink, size, kx,ky, x,y)
  line(tan, size-2, kx,ky, x,y)
  line(mid, size-3, kx+1,ky, x+1,y)
  line(ink, 3, x-2,y+1, x+6,y+1+tip)
  line(near ? sole : rust, 1, x-2,y+1, x+6,y+1+tip)
  line(mid, 2, x,y-1, x+5,y+tip)
  line(cloth.dark, 2, x+1,y-2, x+3,y+tip)
  line(cloth.edge, 1, x+1,y-2, x+3,y+tip)
  // Свободные тёмные штаны с манжетой у колена.
  line(ink, size+3, side,hip, kx,ky-1)
  line(cloth.shade, size+1, side,hip, kx,ky-1)
  line(near ? cloth.dark : cloth.shade, 3, side+2,hip, kx+2,ky-1)
  line(ink, 2, kx-size/2,ky+2, kx+size/2,ky+1)
  line(near ? cloth.light : cloth.base, 1, kx-2,ky+1, kx+3,ky)
}

function robe(o, p, c) {
  const { dx:x, dy:y, hip:h, run, near, far } = p
  const w = o.boss ? 13 : 9
  const lift = 3.5*p.wind + run*Math.sin(o.time*14)*1.5
  const hem = h + (o.seated ? 5 : 10)
  const left = -w - 2 + Math.min(0, near[0]+5) - lift
  const right = w + Math.max(0,far[0]-8) + 2
  // Две полы расходятся над коленями. Кромка с изнанки темнее.
  fill(c.dark, -w,h-3, w,h-3, right,hem-2, 1,hem, left,hem-lift)
  fill(c.base, -w+2,h-2, w-1,h-2, right-1,hem-3, 5,hem-1, -3,h+4, left+2,hem-lift-1)
  fill(c.light, 0,h, w-2,h, right-1,hem-3, 6,hem-2)
  fill(c.shade,-5,h,-2,h+1,left+2,hem-2-lift)
  line(c.edge,1, -1,h+1, 5,hem-1, right-1,hem-3)
  line(c.light,1,left+1,hem-lift-1, -3,hem-2)
  // Плечи двигаются относительно пояса, наклон не вращает ступни.
  fill(c.dark, -w,h, x-w-1,y+3, x-5,y-3, x+6,y-2, x+w+1,y+3, w,h)
  fill(c.base, -w+4,h-1, x-w+2,y, x+5,y-2, x+w,y+2, w-2,h)
  fill(c.light, x+5,y, x+w+1,y+3, w,h, 4,h, x+7,y+6)
  fill(c.shade,-w,h-3, x-w,y+6, x-3,y+10, -2,h-3)
  line(c.dark,2, x-5,y+4, 1,h-4, w-3,h-7)
  fill(tan, x-4,y-6, x+6,y-6, x+6,y+1, x+3,y+7, x-4,y)
  fill(skin,x-1,y-2,x+6,y-3,x+4,y+4)
  line(c.edge,3, x-5,y-2, x+4,y+7)
  line(c.rim,1, x-4,y-2, x+4,y+5)
  line(c.shade,5, x+7,y, 0,h-2)
  line(c.edge,3, x+7,y, -1,h-3)
  line(c.rim,1, x+8,y+1, 1,h-4)
  // Широкий кушак и латунная пряжка.
  box(ink,-w,h-3,w*2+1,5)
  box(c.shade,-w,h-2,w*2,2)
  box(rust,2,h-3,6,5)
  box(gold,2,h-3,5,4)
  box(ink,3,h-2,3,2)
  box(c.rim,2,h-3,2)
}

function ties(o,p,c) {
  const y = p.hip - 2
  const flutter = Math.sin(o.time*13) * (1+2*p.wind)
  const flow = o.flow ?? p.wind
  const middle = -11 - 7*flow
  const end = -14 - 14*flow
  const fold = y + 4 - 4*p.wind + flutter*.5
  const tail = y + 10 - 10*p.wind + Math.cos(o.time*13)*2
  line(c.dark,4, -6,y, middle,fold, end,tail)
  line(c.edge,2, -6,y-1, middle,fold-1, end,tail-1)
  line(c.light,2, -7,y, middle+3,fold+2, end+4,tail+4-flutter)
  box(c.rim,end-1,tail-2,2)
}

function arm(c, x,y, ex,ey, hx,hy, boss, near) {
  const w = boss ? 10 : 8
  line(ink,w+1, x,y, ex,ey)
  line(c.dark,w-1, x,y, ex,ey)
  line(near ? c.base : c.dark,w-3, x,y, ex-1,ey-1)
  line(near ? c.light : c.base,2, x-3,y-3, ex-3,ey-2)
  line(c.edge,1,x-3,y-3, x,y-4, x+2,y-4)
  line(c.shade,2,ex-2,ey-1, ex+2,ey-3)
  line(c.edge,2, ex-3,ey+2, ex+3,ey+1)
  line(ink,w-2,ex,ey+2,hx,hy)
  line(tan,w-4,ex,ey+2,hx,hy)
  line(near ? skin : tan,w-5,ex,ey+1,hx,hy-1)
  line(light,1,ex,ey,hx-1,hy-2)
  const wx = Math.round(.3*ex+.7*hx), wy = Math.round(.3*ey+.7*hy)
  box(c.shade,wx-2,wy-2,5,4)
  box(c.edge,wx-2,wy-2,4,1)
}

function fist(x,y) {
  box(ink,x-3,y-3,6,6)
  box(tan,x-2,y-2,5,4)
  box(skin,x-2,y-2,5,3)
  box(light,x-1,y-2,3)
  box(tan,x,y,3)
}

// Главная рука. Оружие и кисть всегда получают одну точку хвата.
function lead(o,p,c) {
  const { boss, swing = 0, charge = 0, gear, seated, aim = 1 } = o
  const { dx, dy, hip } = p
  let angle, tilt, water
  let x = dx + (boss ? 22 : 18) + Math.round(3*swing - 4*charge)
  let y = dy + 8 + Math.round(5*swing - 9*charge)
  if (gear === 'bucket') {
    x = 20 + Math.round(3*charge + 5*swing)
    y = -29 - Math.round(14*charge + 10*swing)
  } else if (gear === 'ladle' && boss) {
    // К моменту удара ковш деда попадает в центр разлёта веера.
    x += (26-x)*swing + (1-swing)*(2*p.wrist-3*charge)
    y += (-24-y)*swing + (1-swing)*(3*p.wrist-6*charge)
    angle = .09*swing + (1-swing)*(-.8 - .65*charge + .23*p.wrist + .08*p.breath)
    tilt = .72*swing - .45*charge + .12*p.wrist
    water = 1-swing
  } else if (gear === 'ladle') {
    const { follow = 0, scoop = 0, launchX = 38, launchY = -46 } = o
    const unit = 2*(o.scale ?? 1)
    // Зачерпнуть у бедра, отвести локоть и подбросить воду вверх.
    const rest = 20 + aim*dx*.5 + 2*p.wrist - 5*charge + 3*scoop
    x = rest*(1-swing) + (launchX/unit - 10)*swing + 4*follow
    y = (hip - 5 + 2*p.wrist + 12*scoop - 5*charge)*(1-swing)
      + (launchY/unit + 7)*swing - 13*follow
    angle = -.64 + (1-swing)*(.12*p.wrist + .94*scoop - .76*charge) - .56*follow
    tilt = -.67*swing - .29*follow + .47*scoop + .16*charge
    water = (1-swing)*(1-follow)
  } else if (gear === 'heavy') {
    // Кисть поднимается при удержании S, затем ведёт удар вниз по дуге.
    const draw = Math.max(0, -swing)
    const strike = Math.max(0, swing)
    const sway = Math.sin(o.time*9)*draw
    x = 20 + 10*strike - 3*draw + p.wrist*2 + sway
    y = dy + 12 + 8*strike - 18*draw + p.wrist*2 + 2*sway
    angle = o.angle + .11*sway + .12*p.wrist
    tilt = .77*strike - .55*draw + .12*sway
    water = 1-strike
  } else if (gear === 'empty') {
    x = dx + (seated ? 14 : 12) - p.pump
    y = hip + (seated ? 1 : 4 - Math.abs(p.pump))
  }
  // При отходе локоть отводится назад, а ноги и лицо продолжают движение.
  if (gear === 'broom' || gear === 'empty') {
    x -= p.wrist * 3
    y += p.wrist * 3 + p.breath
  }
  if (aim < 0) x = gear === 'broom' ? -Math.min(25, Math.max(15, x - Math.max(0,dx))) : -x
  const shoulder = dx + aim*7
  const ex = (shoulder+x)/2 + aim
  const ey = (dy+3+y)/2 + (gear === 'empty' ? 1 : 7) + p.wrist
  arm(c,shoulder,dy+2,ex,ey,x,y,boss,false)
  let tip = [x,y]
  if (gear === 'bucket') {
    if (!o.released) pail(x+10,y-2)
  } else if (gear === 'ladle' || gear === 'heavy') {
    tip = ladle(x,y,angle,boss || gear === 'heavy',aim,tilt,water)
  } else if (gear === 'broom') {
    tip = broom(x,y,aim*(.32 + swing*1.13 - charge*.67 + p.breath*.055 - p.wrist*.14))
  }
  fist(x,y)
  return tip
}

// Опора — середина подошв. Возвращаем координаты края оружия для искр.
export function drawBather(ctx, x, y, options = {}) {
  const { boss, scale = 1, flip, seated, dash, time = 0, broom = true, aim = 1 } = options
  const c = boss ? ember : jade
  const o = { gear:broom ? 'broom' : 'empty', strideFrame:time*28, ...options, time }
  const p = pose(o)
  const { dx, dy, hip, pump } = p
  leg(p.far,hip,c,false,boss)
  leg(p.near,hip,c,true,boss)
  ties(o,p,c)
  const tip = lead(o,p,c)
  robe(o,p,c)
  const ex = dash ? dx - aim*14 : seated ? -10 : dx - aim*11 + pump*.88
  const ey = dy + (seated ? 9 : 11) - Math.abs(pump)*.3
  const hx = dash ? dx - aim*25 : seated ? -5 : ex + aim*4 + pump*.6 + p.breath
  const hy = dash ? hip-6 : seated ? hip+2 : hip+3 - Math.abs(pump)*1.36 - Math.max(0,pump)*.5 + p.breath
  arm(c,dx-aim*6,dy+1,ex,ey,hx,hy,boss,true)
  fist(hx,hy)
  head(dx+2-p.wrist,dy-12+p.nod,o,c)
  const unit = 2*scale
  if (!options.lift && options.shadow !== false) {
    ctx.save()
    ctx.fillStyle = '#160e1da0'
    ctx.fillRect(Math.round(x-19*unit),Math.round(y-2*unit),Math.round(38*unit),Math.round(3*unit))
    ctx.fillRect(Math.round(x-13*unit),Math.round(y-3*unit),Math.round(26*unit),Math.round(5*unit))
    ctx.restore()
  }
  paint(ctx,x,y,unit,flip,boss,options.portrait)
  return { x:x + (flip ? -1 : 1)*tip[0]*unit, y:y + tip[1]*unit }
}
