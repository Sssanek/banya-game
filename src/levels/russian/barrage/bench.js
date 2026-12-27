// Трапеция настила на холсте. Нижняя панель закрывает доски ниже y=440.
export const bench = { width: 960, back: 178, front: 458, visibleFront: 440 }
export const feet = 26
const slope = 0.6
export const edgeAt = y => 178 - (y - bench.back) * slope

export function keepOnBench(hero) {
  hero.y = Math.max(bench.back + hero.radius, Math.min(bench.visibleFront - feet, hero.y))
  // Расстояние от центра кольца до наклонной стороны измеряется по перпендикуляру.
  const edge = edgeAt(hero.y) + hero.radius * Math.hypot(1, slope)
  hero.x = Math.max(edge, Math.min(bench.width - edge, hero.x))
}

export function benchPath() {
  const { width, back, front } = bench
  const path = new Path2D()
  path.moveTo(edgeAt(back), back)
  path.lineTo(width - edgeAt(back), back)
  path.lineTo(width - edgeAt(front), front)
  path.lineTo(edgeAt(front), front)
  path.closePath()
  return path
}
