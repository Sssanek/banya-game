const palette = {
  '#': '#210f23', w: '#fffad9', s: '#b6dcdf', m: '#60718b',
  o: '#78402e', b: '#bb5b30', t: '#ed943d', h: '#ffda72',
  a: '#5ff8ff', u: '#2084d7', d: '#48384e', g: '#74677f',
  r: '#dc3423', f: '#ff7820', y: '#ffe04a',
  l: '#bedc46', v: '#70a931', k: '#306237',
}

const sprites = {
  broom: [
    '.............######...',
    '...........##kvllvl#..',
    '.........##vlvlvvkk##.',
    '.......##kvlvvkklvllv#',
    '.#######b#vkkvlvvkkkv#',
    '#htthttth#vlvlvvvlllv#',
    '.#######t#kvvkkvvkkk#.',
    '........##kvvllvvkv#..',
    '..........##kkvkvk#...',
    '............######....',
  ],
  log: [
    '......######......',
    '....##tbbooo##....',
    '...#whhhhhhtbo#...',
    '..#whtttbbtttbo#..',
    '.#whtbbboobbtto#..',
    '.#httottttbbbtto#.',
    '#bhtotthhhtootto#.',
    '#ttbottbbhttobtb#.',
    '#btbotbbo#htobtb##',
    '#btbothboobtotbbo#',
    '#otbothhhtboottbo#',
    '#obtbottbbbotbboo#',
    '.#bttbooooobtbbo#.',
    '.#obtttbbbtbbobo#.',
    '..#obbbbbbbbooo#..',
    '...#obbooooooo#...',
    '....##ooboob##....',
    '......######......',
  ],
  bucket: [
    '....######....',
    '..##hhhhht##..',
    '.#htouuuuotb#.',
    '#htawwaaauuob#',
    '#thhhaaaattbo#',
    '#mwsshhhhssmm#',
    '.#mwwwssssmm#.',
    '.#thotttotbo#.',
    '.#thobttobbo#.',
    '.#mwwssssmmm#.',
    '..#tobttobb#..',
    '..#boobbooo#..',
    '...########...',
  ],
  ladle: [
    '..............######..',
    '.###........##hhhttb#.',
    '#hht########htoooooob#',
    '#tohhhhhhhhttbbbbbbbo#',
    '#btttttttttthhhhtttoo#',
    '.###########btttttbo#.',
    '.............#bbboo#..',
    '..............#####...',
  ],
  coal: [
    '......r....',
    '.....rf....',
    '...r.ffr.r.',
    '...ffyffrf.',
    '..rfywyffr.',
    '..##yfy##..',
    '.#ggr##gd#.',
    '#sgdfrddgd#',
    '#dd#dr#dd##',
    '.#########.',
  ],
}

export function drawProp(ctx, kind, x, y, rotation = 0) {
  const rows = sprites[kind]
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  const left = -rows[0].length * 2
  const top = -rows.length * 2
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue
      ctx.fillStyle = palette[row[i]]
      ctx.fillRect(left + i * 4, top + j * 4, 4, 4)
    }
  })
  ctx.restore()
}
