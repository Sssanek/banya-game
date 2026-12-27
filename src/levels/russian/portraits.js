import { faceStage } from '../../art/face-stage.js'

// Крупный план для реплик. Сохраняем исходную посадку глаз, рта и шапки,
// чтобы анимация речи и жара не зависела от пропорций игрового спрайта.
function portraitBase(ctx, boss, hat, skin, shadow) {
  ctx.save()
  ctx.lineCap = ctx.lineJoin = 'round'
  const ink = '#281d21'
  const cloth = boss ? '#cc482a' : '#20887d'
  const accent = boss ? '#ffb445' : '#82f3cf'
  function shape(d, fill, width = 2.2, stroke = ink) {
    const path = new Path2D(d)
    if (fill) { ctx.fillStyle = fill; ctx.fill(path) }
    if (width) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path) }
  }
  shape('M-30 -62Q-44 -60 -45 -36L-27 -30L-17 -54Z', cloth)
  shape('M-32 -21L-29 -51Q-31 -71 -9 -73H16Q33 -70 32 -44L34 -21Q2 -15 -32 -21Z', cloth)
  shape('M-15 -66L11 -38L17 -46L-1 -67ZM20 -68L-10 -37H1L29 -62Z', accent, 1.3)
  shape('M21 -60Q30 -66 38 -55L42 -41Q32 -31 22 -38', cloth)
  // Лицо и головной убор.
  shape('M-27 -93Q-31 -75 -18 -65Q2 -52 23 -66Q31 -73 27 -93Z', skin)
  shape('M-27 -87Q-36 -91 -32 -79Q-30 -74 -23 -76', shadow)
  shape('M-24 -89L-17 -71L-9 -70L-13 -87Z', boss ? '#d7b695' : '#553729', 0)
  if (boss) {
    shape('M-24 -81Q-13 -68 6 -73Q22 -69 27 -77Q34 -61 23 -52L24 -46L14 -48L7 -42L-1 -47L-9 -45L-10 -51Q-29 -59 -24 -81Z', '#eed5ae')
    shape('M-21 -68L-4 -53L-5 -60L6 -48L14 -55L11 -49L6 -45L-1 -49L-7 -48L-9 -54Z', '#b39989', 0)
    shape('M8 -76Q-2 -79 -14 -66Q-5 -64 8 -70Q22 -62 29 -68Q19 -79 8 -76Z', '#fff5d7', 1.4)
  }
  const felt = { wool: '#f3aa30', felt: '#9fe4ce', linen: '#f9e5b1' }[hat] || '#fbf0d4'
  shape('M-8 -116Q-14 -131 -1 -128Q7 -126 0 -116Z', cloth)
  shape('M-35 -88Q-25 -96 -22 -110Q-18 -120 -3 -120Q18 -122 23 -106L32 -94Q33 -88 24 -90Q0 -94 -26 -84Q-36 -79 -35 -88Z', felt)
  shape('M-32 -86Q-18 -95 -11 -115L0 -118Q-4 -103 2 -96Z', '#b68f694f', 0)
  shape('M-30 -90Q-7 -101 27 -95', null, 2.4, cloth)
  shape('M-3 -116Q4 -112 4 -100', null, 1, '#b8976e')
  shape('M12 -113L14 -109L18 -108L15 -105L16 -101L12 -103L8 -101L9 -105L6 -108L10 -109Z', cloth, 0)
  ctx.restore()
}

export function drawPortrait(c, { boss, hat, heat, shelf, time, talking }) {
  const stage = faceStage(heat)
  const angry = boss && shelf === 3
  const beat = Math.floor(time * 12)
  const breath = Math.sin(time * (stage === 5 ? 11 : 8))
  const jaw = talking ? [0, 2, 4, 1, 3][beat % 5] : stage >= 4 ? Math.round(2 + breath*2) : 0
  const ink = '#291b20'
  const cheek = ['#ffbd8d', '#ffa878', '#ef976c', '#eb805a', '#da694b', '#bc4435'][stage]
  const shadow = ['#b85e40', '#b25639', '#a64732', '#993530', '#862936', '#651d30'][stage]
  const light = ['#ffda9c', '#ffd08f', '#ffc186', '#ffae76', '#ff9b6a', '#fa7847'][stage]
  const path = (fill, d) => {
    c.fillStyle = fill
    c.fill(new Path2D(d))
  }
  c.save()
  c.beginPath()
  c.rect(0, 0, 60, 64)
  c.clip()
  c.fillStyle = boss ? angry ? '#661c16' : '#873120' : stage >= 4 ? '#252136' : '#174e49'
  c.fillRect(0, 0, 60, 64)
  const slump = !boss && stage >= 4 ? (stage-3)*2 : 0
  c.translate(29, 106 + slump - Math.round(jaw * .45 + Math.sin(time * 4) * (stage ? 1 : .4)))
  if (slump) c.rotate(-.018 * slump)
  c.scale(.86, .86)
  portraitBase(c, boss, boss ? null : hat, cheek, shadow)

  // Срез скулы, тень от шапки и щетина.
  path(cheek, 'M-16 -86L-2 -90L25 -90L26 -80L23 -72L15 -69L-5 -69L-16 -74Z')
  path(shadow, 'M-16 -86L-4 -89L22 -91L25 -88L7 -87L-8 -82L-11 -76L-3 -72L-11 -71L-17 -76Z')
  path(light, 'M-9 -78L-4 -76L4 -76L-4 -73L-10 -75Z')
  if (boss) {
    path('#ad8e76','M-24 -78L-18 -69L-12 -67L-16 -63L-9 -58L-11 -65L-5 -60L-1 -53L6 -49L12 -54L9 -48L15 -51L10 -45L6 -43L0 -47L-7 -46L-11 -52L-19 -57L-24 -65Z')
    path('#654037','M-12 -80L-6 -81L-12 -78ZM-9 -73L-3 -75L-5 -73ZM20 -76L26 -79L25 -77Z')
    path('#fff1c1','M-13 -66L0 -74L7 -73L17 -74L27 -68L18 -68L9 -70L0 -67Z')
  } else {
    path('#6c4339','M-18 -77L-11 -71L-2 -66L16 -66L24 -72L21 -65L14 -61L1 -60L-12 -64L-19 -70Z')
    path('#ab6951','M-11 -70L-2 -65L17 -66L12 -62L-1 -62Z')
    path(ink,'M-16 -73L-12 -69L-15 -70ZM-9 -68L-6 -65L-9 -66ZM-3 -66L-1 -63L-4 -64ZM10 -64L12 -62L9 -62Z')
  }

  // Спокойный взгляд остаётся только в начале схватки.
  const blink = beat % 25 === 17
  if (stage === 1 && !angry) {
    path(ink,'M-11 -84L-6 -88L4 -87L4 -85L-6 -86ZM15 -86L25 -88L24 -85L16 -83Z')
    if (boss) path('#fff1c1','M-12 -84L-6 -89L5 -88L-5 -87ZM15 -87L26 -89L24 -87L16 -85Z')
    path(ink,'M-6 -82H4V-80H-5ZM16 -82L24 -84V-82L17 -80Z')
    if (!blink) path(ink,'M-1 -81H3V-77H0ZM20 -82H23V-78H20Z')
  } else if (stage || angry) {
    const scowl = angry || (boss && stage >= 2) || stage === 3
    const spent = !boss && stage >= 4
    path(shadow,'M-11 -82L4 -81L5 -78L-3 -77ZM16 -83L25 -84L23 -79L18 -79Z')
    if (stage >= 2) path('#622635','M-6 -78L4 -78L0 -76ZM18 -78L25 -80L23 -77ZM-11 -80L-6 -79L-12 -78Z')
    if (stage >= 3) path(shadow,'M-9 -72L-2 -75L-5 -70ZM20 -74L26 -77L24 -72ZM3 -88L9 -85L5 -85Z')
    if (spent) {
      path(ink,'M-11 -84L2 -88L6 -86L-3 -84L-9 -82ZM15 -87L19 -88L26 -85L24 -83L17 -85Z')
      path(shadow,'M-11 -82L4 -84L5 -80L2 -76L-7 -77ZM16 -84L24 -83L24 -78L18 -76Z')
    } else {
      path(ink,scowl
        ? 'M-12 -87L-4 -88L7 -83L6 -80L-4 -83ZM15 -84L25 -90L26 -86L15 -80ZM8 -88L11 -84L10 -81Z'
        : 'M-11 -87L-5 -87L6 -85L5 -82L-7 -84ZM15 -86L26 -89L24 -86L16 -83Z')
      if (boss) path('#fff1c1',scowl
        ? 'M-12 -88L-3 -89L6 -84L-3 -86ZM16 -85L24 -90L24 -88L17 -84Z'
        : 'M-12 -87L-6 -89L6 -86L-5 -87ZM15 -86L24 -90L23 -88L16 -85Z')
    }
    path(ink, spent || blink
      ? 'M-7 -81L4 -81L4 -79L-4 -79ZM16 -82L24 -83L22 -80L17 -80Z'
      : 'M-6 -83L5 -82L4 -78L-3 -79ZM16 -82L24 -85L23 -80L17 -79Z')
    if (!blink || angry) {
      if (spent) path('#ffd394',stage === 5 ? 'M17 -81L21 -82L21 -80L18 -80Z' : 'M-3 -80H1V-79H-3ZM17 -81L21 -82L21 -80L18 -80Z')
      else path(angry ? '#ffb436' : '#ffedc0','M-4 -82L2 -81L1 -79L-2 -80ZM17 -81L21 -83L20 -80L18 -80Z')
    }
    if (angry && stage === 5) {
      path('#ff542a','M2 -81L-11 -83L-20 -86L-13 -81L0 -79ZM17 -82L31 -88L26 -82L18 -79Z')
      path('#fff598','M2 -82L-11 -82L-1 -79L2 -79ZM17 -81L26 -84L19 -79L17 -79Z')
      path('#ffd345','M12 -112L14 -108L17 -108L14 -105L15 -102L12 -104L9 -102L10 -106L7 -108L11 -108Z')
    }
  } else {
    path(boss ? '#fff5d7' : '#65352e',
      'M-10 -83Q-6 -90 4 -85Q-3 -86 -10 -81ZM15 -86Q21 -91 25 -85Q20 -87 15 -84Z')
    path('#fa775f',
      'M-12 -76Q-8 -79 -3 -76Q-7 -71 -12 -76ZM19 -76Q23 -80 27 -77Q25 -73 19 -76Z')
    if (blink) {
      path(ink,'M-5 -79Q-1 -85 4 -79L4 -77Q-1 -81 -5 -77ZM16 -79Q20 -85 24 -79L24 -77Q20 -81 16 -77Z')
    } else {
      for (const x of [0,20]) {
        c.fillStyle = ink
        c.beginPath()
        c.ellipse(x,-80,2.7,3.7,0,0,Math.PI*2)
        c.fill()
        c.fillStyle = '#fff8d7'
        c.fillRect(x-1,-83,2,2)
      }
    }
  }
  path(shadow,'M6 -82L12 -83L18 -76L15 -73L5 -75Z')
  path(light,'M8 -81L11 -82L15 -77L8 -77Z')
  path(ink,'M5 -76L9 -75L16 -76L14 -74L7 -74Z')
  const y = boss ? -66 : -69
  c.translate(0, y)
  if (stage || angry) {
    path(ink,stage === 1 ? 'M-4 -3L2 0L16 -1L14 1L0 2Z' : 'M-3 1L2 -1L14 -2L19 1L13 0L1 3Z')
    if (jaw || stage >= 2 || angry) {
      const open = jaw + (stage >= 4 ? 4 : 2)
      path(ink,`M-1 0L14 -1L18 1L15 ${open}L3 ${open+1}Z`)
      path('#ffe2b1','M1 0L14 -1L16 1L11 1L10 2L2 2Z')
      if (open > 4) path('#cd5041',`M4 ${open}L9 ${open-2}L14 ${open-1}L12 ${open}Z`)
    }
  } else {
    path(ink, `M-2 -2Q8 2 19 -2Q9 ${6+2*jaw} -2 -2Z`)
    if (jaw > 1) path('#ff9470', `M3 2Q8 0 14 2Q9 ${2+2*jaw} 3 2Z`)
  }
  c.translate(0, -y)
  // Мелкие блики пота у виска и на щеке вместо крупных капель.
  for (let i = 0; i < Math.min(stage, 3); i++) {
    const x = [-15, 25, -8][i], drop = (beat + i * 6) % 18
    if (drop > 13) continue
    c.fillStyle = '#562c2b'
    c.fillRect(x, -84 + drop, 2, 4)
    c.fillStyle = '#fff4cd'
    c.fillRect(x - 1, -85 + drop, 2, 3)
  }
  c.restore()
}
