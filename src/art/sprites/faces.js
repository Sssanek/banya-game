import { faceStage } from '../face-stage.js'
import { color, ink, stamp, box, line } from './pixels.js'

// Округлые щёки, нос пуговкой и румянец видны даже на дальней полке.
// Глаза рисуем отдельно, чтобы прищуриваться и моргать без смены головы.
const young = [
  '..hhhhhhhhhhhhhhh....',
  '.hbhhhhhhsssssssss...',
  '.hhbhhhssoofffffffo..',
  '.hhbhhsofrrrffflfrr..',
  '.hhhhhsofffffllffflf.',
  '.hbhhhoffffflffffflf.',
  '.hhhhsoffffffffffflf.',
  '.hshhsofffffffoolfff.',
  'soffhsofffffollfloff.',
  'sffohofppppffooooopp.',
  '.soosffpppfffoosofpf.',
  '..hsooffffrfffffffro.',
  '...hsooffffr#####ro..',
  '....hssofffffppffo...',
  '......ssooffffffo....',
  '........ssoooooo.....',
]

const elder = [
  '...mmmmdddddddddddddd....',
  '..mdddddmmssssssssssso...',
  '..dwwddmsoofffffffffoo...',
  '.mdwddmsodwwwdffflfdwwd..',
  '.dwwddmowwwddffllffddwwd.',
  '.dwddmsoffffffflffffflfo.',
  '.dwdmmoofffffffffffffffo.',
  '.mdwdmoffffffffooofffffo.',
  'sofdmdofpppffoollfsofppr.',
  'sffomdoopppfopflffpopppo.',
  '.sosddmooffffspooopoffod.',
  '..mdddmmdwwwwwsssswwwddm.',
  '..dwwddwwwwwwwwddwwwwwwwd',
  '..mdwwwwwwddrmmddmmrddwwd',
  '..mdwdddddmmmr####rmdmdd.',
  '...mdwwdddwwwdpppdwwddw..',
  '...mddwwwwwwwwddwwwwdwd..',
  '....mddwwwwwwwwwwwwdwd...',
  '.....mddwdwwwwwwwddwd....',
  '......mdmdddwwwwddmd.....',
  '.........mddddddm........',
  '...........mddm..........',
]

const cap = [
  '.........ttt.............',
  '........tT.t.............',
  '........tTtt.............',
  '......mmddddwwwww........',
  '.....mdddddwwwwwww.......',
  '....mddddwwdwwwwtww......',
  '...mmdddwwwdwwwwtwww.....',
  '...mddddwwwdwwtttttww....',
  '..mmdddwwwdwwwwtttwww....',
  '..mddddwwwdwwwwtwtwwww...',
  '.mmddddddtttttttttttttt..',
  'mmdttttttwwwwwwwwwwwwwdd.',
  'mttddwwwwwwddddddddddmmm.',
  'mddddmmmmmm..............',
]

const face = {
  '#': ink, h: color(0x422535), b: color(0x753839), r: color(0x662839),
  s: color(0xc15a42), o: color(0xf9985f), f: color(0xffc48a), l: color(0xffe6ae),
  p: color(0xff7763), m: color(0xb28972), d: color(0xefd1a1), w: color(0xfff8d7),
}
const felt = {
  linen: [0xa57462, 0xe9b77d, 0xffe6ac],
  felt: [0x447880, 0x7dc7b8, 0xcfefca],
  wool: [0xac4726, 0xf4912d, 0xffdb52],
}

// Войлок и седина сохраняют цвет даже при перегреве.
const skin = [
  face,
  ...[
    [0xffb67c,0xf48253,0xb94a39,0xffe2a1,0xf86f50],
    [0xfa996a,0xe26145,0x9c3938,0xffce90,0xe6503e],
    [0xf68254,0xcd4737,0x842a36,0xffba78,0xd44635],
    [0xe75d43,0xb63034,0x752031,0xffab63,0xb93032],
    [0xc93a36,0x922333,0x55152d,0xff8346,0x982235],
  ].map(([f,o,s,l,p]) => ({ ...face, f:color(f), o:color(o), s:color(s), l:color(l), p:color(p) })),
]

function strain(x, y, boss, stage, closed, time) {
  const tone = skin[stage]
  const pant = stage >= 4 && Math.sin(time * (stage === 5 ? 11 : 8)) > 0
  for (const side of [-1,1]) {
    const eye = x + (boss ? 15 + side*5 : 13 + side*4)
    const brow = boss ? face.d : face.h
    const weary = !boss && stage >= 4
    const outer = weary ? 5 : stage <= 1 ? 4 : 3
    const inner = weary ? 3 : stage >= 3 ? 5 : 4
    line(ink, 1, eye+2*side, y+outer, eye-2*side, y+inner)
    line(brow, 1, eye+2*side, y+outer-1, eye-2*side, y+inner-1)
    if (closed || (stage === 5 && side === -1 && !boss)) {
      box(ink, eye-1, y+6, 3)
    } else {
      box(ink, eye-1, y+6, 4, 2)
      box(face.w, eye-1, y+6, 2)
      if (stage === 1) box(ink, eye+1, y+5, 2)
      if (boss && stage >= 4) box(stage === 5 ? face.w : tone.l, eye-1, y+6, 3)
    }
    if (stage >= 2) box(tone.s, eye-1, y+8, 2)
  }
  // Сначала исчезает улыбка, потом герой стискивает зубы и начинает хватать воздух.
  const mx = x + (boss ? 12 : 10), my = y + (boss ? 13 : 11)
  box(boss ? face.m : tone.f, mx, my, 9, 3)
  box(ink, mx+1, my+1, 6)
  if (stage === 1) box(ink, mx, my, 2)
  if (stage >= 2 || closed) {
    box(ink, mx+2, my, 5)
    box(ink, mx+1, my+2, 6)
    box(face.w, mx+2, my+1, stage === 2 ? 3 : 5)
    if (pant || stage === 5) {
      box(ink, mx+2, my+2, 5, pant ? 2 : 1)
      box(tone.p, mx+3, my+(pant ? 3 : 2), 3)
    }
  }
  if (stage >= 3) line(tone.s, 1, mx-1, my, mx, my+1)
  for (let i = 0; i < Math.min(3, stage); i++) {
    const drop = Math.floor((time*(6+stage) + i*5) % 15)
    if (drop > 10) continue
    const sx = x + [6, boss ? 23 : 19, 9][i]
    const sy = y + (i === 2 ? 8 : 3) + Math.floor(drop * (i === 2 ? .5 : .85))
    box(tone.s, sx+1, sy+1, 1, 2)
    box(face.w, sx, sy, 1, 2)
  }
}

export function head(x, y, { boss, hat, time, hurt, seated, heat, focused, jaw }, cloth) {
  const stage = faceStage(heat)
  const dx = Math.round(x) - (boss ? 10 : 9)
  const dy = Math.round(y)-2 + (stage >= 4 && Math.sin(time*8) > 0 ? 1 : 0)
  stamp(boss ? elder : young, skin[stage], dx, dy)
  const blink = (time + (boss ? .73 : 0)) % 3.9 > 3.76
  const grin = seated && Math.sin(time*3 + (boss ? 2 : 0)) > .45
  if (stage || focused) strain(dx, dy, boss, stage, blink || hurt > .1, time)
  else for (const pos of boss ? [10,20] : [9,17]) {
    const eye = dx+pos
    if (blink || hurt > .1 || grin) {
      box(ink, eye-1,dy+6,3)
      if (grin) box(ink,eye,dy+5,2)
    } else {
      box(ink,eye,dy+5,2,3)
      box(face.w,eye,dy+5)
    }
  }
  if (jaw) {
    const open = Math.ceil(jaw / 2)
    const mx = dx + (boss ? 13 : 11), my = dy + (boss ? 13 : 11)
    box(ink, mx, my, 7, 2+open)
    box(face.w, mx+1, my, 5)
    box(face.p, mx+2, my+open, 3)
  }
  const shades = !boss && felt[hat]
  const palette = { ...face, t: cloth.base, T: cloth.rim }
  if (shades) [palette.m, palette.d, palette.w] = shades.map(color)
  stamp(cap, palette, Math.round(x)-12, dy-11)
}
