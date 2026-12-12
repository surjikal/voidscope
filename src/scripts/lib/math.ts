export interface Rectangle {
  width: number
  height: number
}

export interface Vector2D {
  x: number
  y: number
}

export const euclideanDistance = (start: Vector2D, end: Vector2D): number =>
  Math.hypot(start.x - end.x, start.y - end.y)
