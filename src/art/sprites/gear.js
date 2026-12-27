import { box, color, fill, line, stamp, ink } from './pixels.js'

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

export function ladle(x, y, angle, large, aim, tilt, water) {
  const length = large ? 22 : 12
  const r = large ? 7 : 5
  const tx = x + aim*Math.round(Math.cos(angle)*length)
  const ty = y + Math.round(Math.sin(angle)*length)
  line(ink, 4, x,y, tx,ty)
  line(wood, 3, x,y, tx,ty)
  line(amber, 2, x,y, tx,ty)
  line(glint, 1, x,y-1, tx,ty-1)

  // Чаша поворачивается вместе с кистью. Тёмное дно, обод и вода рисуются
  // на той же сетке, что и рука, даже при броске через плечо.
  const cos = Math.cos(tilt), sin = Math.sin(tilt)
  const at = (u,v) => [tx + aim*(u*cos - v*sin), ty + u*sin + v*cos]
  const w = r+2
  fill(ink, ...at(-w-1,-3), ...at(w+1,-3), ...at(w,r-2), ...at(r-2,r+1),
    ...at(2-r,r+1), ...at(-w,r-2))
  fill(wood, ...at(-w,-2), ...at(w,-2), ...at(w-1,r-2), ...at(r-2,r),
    ...at(2-r,r), ...at(1-w,r-2))
  fill(amber, ...at(1-w,-1), ...at(w,-2), ...at(w-2,r-2), ...at(3-r,r-1))
  line(glint, 2, ...at(r,-1), ...at(r-2,r-3))
  line(ink, 5, ...at(1-w,-2), ...at(w-1,-2))
  line(glint, 3, ...at(1-w,-2), ...at(w-1,-2))
  line(plank.o, 2, ...at(1-r,-2), ...at(r-1,-2))
  if (water > 0) {
    const half = Math.max(1,Math.round((r-1)*water))
    line(large ? glint : plank.a, 2, ...at(-half,-3), ...at(half,-3))
    box(plank.w, ...at(0,-4), 2)
  }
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
