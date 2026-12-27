import { color, ink, stamp, box } from './pixels.js'

// Три четверти вправо. У героя тёмный висок и щетина, у деда ломаный
// силуэт усов и бороды. Петля и отворот на шапке повторяют цвет халата.
const young = [
  '.hhhhhhhhhhhh...',
  'hhhhhhhsrrrrrr..',
  'hhbhhbsssooooo..',
  'hhbhhsrrfffffl..',
  'hhhbhh###rfl###.',
  'hhhhhffw##lrw#..',
  'hhrohsorrrfffo..',
  'hslrhsfflffflfl.',
  '.hsshsofffoossr.',
  '.hhrsssoffflff..',
  '..hrbsssoo###s..',
  '..hrrbbsssoffr..',
  '...rsorbbssssb..',
  '....sffrbbbbb...',
]

const elder = [
  '..bbbdddddddddd....',
  '.bddmmmmmssssooo...',
  'bdmddmmrssofffffo..',
  'bdmmmdrroooooofoo..',
  'dmwdmmwwddorrlrddw.',
  'dmwdmdrr##dfrfd##r.',
  'mmdmdmffw#offlfl#o.',
  'bmsodmosssfflffors.',
  'bslrdmfffoooolllffo',
  '.msodmdssooforrroo.',
  '.bmdmmddwwwdssdwdd.',
  'bmddmddwwwddddwwwwd',
  '.bdmdwwddmrrrmmddwd',
  '.bddwdddmdooomddmd.',
  '..bmdmdwddwwwddmm..',
  '..bmddmdwdwwwddmd..',
  '...bmdmddddwdmdm...',
  '....bmmdmddwdmd....',
  '....bm.dmmdmdm.....',
  '.......bm.dm.......',
  '..........m........',
]

const cap = [
  '........tt.........',
  '.......tTt.........',
  '....mmddwwwdd......',
  '...mmdddwwwwww.....',
  '...mdddwwwwwtw.....',
  '..mmdddwwwttttt....',
  '..mmddwwdwwtwtww...',
  '..mmdddttttttttt...',
  '.mmttttdwwwwwwwdd..',
  'mttddwwwwddddddddm.',
  'mddddmmmmmmmmmmmmm.',
]

const face = {
  '#': ink, h: color(0x292032), b: color(0x513143), r: color(0x863c39),
  s: color(0xbd5540), o: color(0xe68254), f: color(0xffaf70), l: color(0xffdd94),
  m: color(0x99828a), d: color(0xe4c3a0), w: color(0xfff2c8),
}

const felt = {
  linen: [0xa57462, 0xe9b77d, 0xffe6ac],
  felt: [0x447880, 0x7dc7b8, 0xcfefca],
  wool: [0xac4726, 0xf4912d, 0xffdb52],
}

export function head(x, y, { boss, hat, time, hurt, seated }, cloth) {
  const skin = boss ? elder : young
  const dx = x - (boss ? 8 : 6)
  stamp(skin, face, dx, y)
  if ((time + (boss ? .73 : 0)) % 3.9 > 3.78 || hurt > .2 || (boss && seated)) {
    box(face.s, dx + 8, y + 6, 3)
    box(ink, dx + 7, y + 5, 4)
    box(ink, dx + (boss ? 15 : 12), y + 5, 3)
    box(face.s, dx + (boss ? 15 : 12), y + 6, 3)
  }
  const shades = !boss && felt[hat]
  const palette = { ...face, t: cloth.base, T: cloth.rim }
  if (shades) [palette.m, palette.d, palette.w] = shades.map(color)
  stamp(cap, palette, x - 9, y - 9)
  if (boss) {
    box(face.d, x - 9, y, 2, 2)
    box(face.m, x + 8, y, 3)
  }
}
