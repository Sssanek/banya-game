// Одни пороги для крупного плана и спрайта. Вода откатывает выражение сразу.
export function faceStage(heat = 0) {
  if (heat >= 90) return 5
  if (heat >= 65) return 4
  if (heat >= 50) return 3
  if (heat >= 33) return 2
  if (heat >= 15) return 1
  return 0
}
