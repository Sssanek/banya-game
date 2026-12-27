import { box, color, line, stamp, ink } from './pixels.js'

const wood = color(0x883b29), amber = color(0xed8a33), glint = color(0xffde74)
const bucket = [
  '.....##############.....',
  '...##bbbbhttttttttb##...',
  '..#ttthhhhhhhhhhhhttt#..',
  '.#thhbuuaaaawaaauubhht#.',
  '#thhuuaawwaaaaaaauuuhht#',
  '#tthhaaaaaaaaaaauuuhhtt#',
  '#bttthhhhhhhhhhhhhhhttb#',
  '#mbbttttttttttttttttbbm#',
  '.#smmggggggggggggggmms#.',
  '.#msswwwwwwwwwwwwwwssm#.',
  '.#bobbtttbthhtbtttbbob#.',
  '.#bobbtttbthttbtttbbob#.',
  '..#obbbttbthttbttbbbo#..',
  '..#obbbttbthttbttbbbo#..',
  '..#obbbttbthttbttbbbo#..',
  '..#mggggggggggggggggm#..',
  '...#msswwwwwwwwwwssm#...',
  '...#obbttbttttbttbo#....',
  '...#oobttbttttbtbbo#....',
  '....##obbobbbboob##.....',
  '......###########.......',
]
const plank = {
  '#': ink, b:wood, t:amber, h:glint, o:color(0x57243a),
  u:color(0x287eb8), a:color(0x62efe0), w:color(0xfff8cc),
  m:color(0x50425c), g:color(0x847896), s:color(0xabc0cd),
}
export function pail(x,y) {
  stamp(bucket,plank,x-12,y-10)
}

export function ladle(x, y, angle, large) {
  const length = large ? 22 : 12
  const r = large ? 7 : 5
  const tx = x + Math.round(Math.cos(angle)*length)
  const ty = y + Math.round(Math.sin(angle)*length)
  line(ink, 4, x,y, tx,ty)
  line(wood, 3, x,y, tx,ty)
  line(amber, 2, x,y, tx,ty)
  line(glint, 1, x,y-1, tx,ty-1)
  for (let j = -r; j <= r; j++) {
    const half = Math.round(Math.sqrt(r*r-j*j)*1.25)
    box(wood,tx-half-1,ty+j,half*2+3)
    if (half) box(j < -2 ? amber : j > 1 ? wood : glint,tx-half,ty+j,half*2+1)
    if (j < -1 && half > 1) box(plank.o,tx-half+1,ty+j,half*2-1)
  }
  box(amber,tx-3,ty+2,6)
  box(glint,tx-2,ty+3,3)
  box(large ? glint : plank.a,tx-r+2,ty-3,2*r-3,2)
  box(plank.w,tx-1,ty-3,3)
  return [tx,ty]
}

const leaves = [0x193536,0x28533a,0x50852d,0x98c443,0xe3ed62].map(color)
export function broom(x, y, angle) {
  const dx = Math.sin(angle), dy = -Math.cos(angle)
  const point = (r, s = 0) => [Math.round(x + dx*r - dy*s), Math.round(y + dy*r + dx*s)]
  line(wood, 4, ...point(-5), ...point(18))
  line(amber, 2, ...point(-5), ...point(18))
  for (let j = -2; j <= 2; j++) {
    const r = 32 - Math.abs(j)*3
    line(leaves[0], 6, ...point(13,j), ...point(r,j*4))
    line(leaves[1], 5, ...point(14,j), ...point(r,j*4))
    line(leaves[2], 4, ...point(17,j*2), ...point(r,j*4))
    line(leaves[3], 3, ...point(23,j*3), ...point(r,j*4))
    line(leaves[4], 1, ...point(r-3,j*4-1), ...point(r,j*4-1))
  }
  // Светлые листья сдвинуты относительно веток, чтобы веник
  // не превращался в параллельные полосы при горизонтальном взмахе.
  for (const [r,s] of [[15,-3],[17,2],[23,-6],[24,3],[28,-2],[21,7],[30,4]]) {
    line(leaves[1], 3, ...point(r,s), ...point(r+3,s+2))
    line(leaves[3], 2, ...point(r+1,s), ...point(r+3,s+2))
    box(leaves[4], ...point(r+3,s+1))
  }
  line(wood, 4, ...point(11,-2), ...point(11,2))
  line(glint, 2, ...point(11,-2), ...point(11,2))
  return point(30)
}
