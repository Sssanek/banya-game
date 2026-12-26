import { drawBather } from '../../art/bather.js'

// Тот же боец и тот же ракурс, что на полке. Штрихи поверх лица заданы
// в координатах drawBather, от подошв. Кивок двигает и силуэт, и детали.
export function drawPortrait(c, { boss, hat, heat, shelf, time, talking }) {
  const stage = heat >= 90 ? 3 : heat >= 65 ? 2 : heat >= 33 ? 1 : 0
  const angry = boss && shelf === 3
  const beat = Math.floor(time * 12)
  const jaw = talking ? [0, 2, 4, 1, 3][beat % 5] : stage === 3 ? 2 : 0
  const ink = '#291b20'
  const cheek = ['#ffbd8d', '#ef976c', '#da694b', '#bc4435'][stage]
  const shadow = ['#b85e40', '#a64732', '#92352f', '#76232a'][stage]
  const light = ['#ffda9c', '#ffc186', '#ff9b6a', '#fa7847'][stage]
  const path = (fill, d) => {
    c.fillStyle = fill
    c.fill(new Path2D(d))
  }
  c.save()
  c.beginPath()
  c.rect(0, 0, 60, 64)
  c.clip()
  c.fillStyle = boss ? angry ? '#661c16' : '#873120' : '#174e49'
  c.fillRect(0, 0, 60, 64)
  c.translate(29, 106 - Math.round(jaw * .45 + Math.sin(time * 4) * (stage ? 1 : .4)))
  c.scale(.86, .86)
  drawBather(c, 0, 0, { boss, hat: boss ? null : hat, broom: false })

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

  // Узкие глазницы и тяжёлые надбровья. К перегреву веки опускаются.
  const blink = beat % 25 === 17
  const squint = !angry && (stage === 3 || blink)
  path(shadow,'M-11 -82L4 -81L5 -78L-3 -77ZM16 -83L25 -84L23 -79L18 -79Z')
  if (stage || boss) path('#734036','M-6 -78L4 -78L0 -76ZM18 -78L25 -80L23 -77ZM-11 -80L-6 -79L-12 -78Z')
  path(ink, angry
    ? 'M-12 -87L-4 -88L7 -83L6 -80L-4 -83ZM15 -84L25 -90L26 -86L15 -80ZM8 -88L11 -84L10 -81Z'
    : 'M-11 -87L-5 -87L6 -85L5 -82L-7 -84ZM15 -86L26 -89L24 -86L16 -83Z')
  if (boss) path('#dfca9f',angry
    ? 'M-12 -88L-3 -89L6 -84L-3 -86ZM16 -85L24 -90L24 -88L17 -84Z'
    : 'M-12 -87L-6 -89L6 -86L-5 -87ZM15 -86L24 -90L23 -88L16 -85Z')
  path(ink, squint
    ? 'M-6 -81L4 -81L4 -79L-4 -79ZM16 -82L24 -83L22 -80L17 -80Z'
    : 'M-5 -83L5 -82L4 -79L-2 -79ZM16 -82L24 -85L23 -80L17 -79Z')
  if (!squint) {
    path(angry ? stage === 3 ? '#ffda65' : '#ffa43d' : '#ffe2b3',
      'M-3 -82L2 -81L1 -80L-2 -80ZM17 -81L20 -82L20 -80L18 -80Z')
  }
  path(shadow,'M6 -82L12 -83L18 -76L15 -73L5 -75Z')
  path(light,'M8 -81L11 -82L15 -77L8 -77Z')
  path(ink,'M5 -76L9 -75L16 -76L14 -74L7 -74Z')
  const y = boss ? -66 : -69
  c.translate(0, y)
  path(ink, 'M-2 1L3 -1L14 -2L19 1L14 0L0 3Z')
  if (jaw || angry) {
    c.fillStyle = ink
    c.fillRect(0, 0, 16, jaw + 2)
    c.fillStyle = '#f8ddb2'
    c.fillRect(2, 0, 11, angry ? 2 : 1)
  }
  c.translate(0, -y)
  // Мелкие блики пота у виска и на щеке вместо крупных капель.
  for (let i = 0; i < stage; i++) {
    const x = [-14, 24, -7][i], drop = (beat + i * 6) % 18
    if (drop > 13) continue
    c.fillStyle = '#562c2b'
    c.fillRect(x, -84 + drop, 2, 4)
    c.fillStyle = '#fff4cd'
    c.fillRect(x - 1, -85 + drop, 2, 3)
  }
  c.restore()
}
