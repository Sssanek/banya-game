import { color, ink, stamp, box } from './pixels.js'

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

export function head(x, y, { boss, hat, time, hurt, seated }, cloth) {
  const dx = Math.round(x) - (boss ? 10 : 9)
  const dy = Math.round(y)-2
  stamp(boss ? elder : young, face, dx, dy)
  const blink = (time + (boss ? .73 : 0)) % 3.9 > 3.76
  const grin = seated && Math.sin(time*3 + (boss ? 2 : 0)) > .45
  for (const pos of boss ? [10,20] : [9,17]) {
    const eye = dx+pos
    if (blink || hurt > .1 || grin) {
      box(ink, eye-1,dy+6,3)
      if (grin) box(ink,eye,dy+5,2)
    } else {
      box(ink,eye,dy+5,2,3)
      box(face.w,eye,dy+5)
    }
  }
  const shades = !boss && felt[hat]
  const palette = { ...face, t: cloth.base, T: cloth.rim }
  if (shades) [palette.m, palette.d, palette.w] = shades.map(color)
  stamp(cap, palette, Math.round(x)-12, dy-11)
}
