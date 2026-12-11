export const step = 0.25
export const visibilityThreshold = 0.65
export const labels = {
  raised: 'Both wrists at or above shoulder height',
  other: 'At least one wrist below shoulder height',
  unclear: 'Unclear'
}

export function visible(point) {
  return Number.isFinite(point?.x) && Number.isFinite(point?.y) &&
    point.visibility >= visibilityThreshold
}

export function classify(points) {
  const [leftShoulder, rightShoulder, leftWrist, rightWrist] =
    [11, 12, 15, 16].map(index => points[index])
  const required = [leftShoulder, rightShoulder, leftWrist, rightWrist]
  if (!required.every(visible)) return 'unclear'
  return leftWrist.y <= leftShoulder.y && rightWrist.y <= rightShoulder.y
    ? 'raised' : 'other'
}
