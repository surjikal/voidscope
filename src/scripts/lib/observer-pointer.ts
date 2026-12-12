import type { Vector2D } from './math'

interface PointerDragState {
  offset: Vector2D
  startOffset: Vector2D
  startPosition: Vector2D
}

export interface PointerObserverState {
  position: Vector2D
  previousPosition: Vector2D
  percentPosition: Vector2D
  offset: Vector2D
  active: boolean
}

const getPositionFromMouseEvent = (event: MouseEvent): Vector2D => ({
  x: Math.floor(event.clientX),
  y: Math.floor(event.clientY),
})

const getPercentagePositionFromMouseEvent = (event: MouseEvent): Vector2D => {
  if (!(event.target instanceof Element)) return { x: 0, y: 0 }
  const { width, height } = event.target.getBoundingClientRect()
  if (width === 0 || height === 0) return { x: 0, y: 0 }
  return {
    x: Math.floor(event.clientX / width),
    y: Math.floor(event.clientY / height),
  }
}

export class PointerObserver {
  private readonly element: HTMLElement
  private readonly window: Window
  private readonly cleanups: (() => void)[] = []
  private readonly state: PointerObserverState = {
    position: { x: 0, y: 0 },
    previousPosition: { x: 0, y: 0 },
    percentPosition: { x: 0, y: 0 },
    offset: { x: 0, y: 0 },
    active: false,
  }
  private readonly drag: PointerDragState = {
    offset: { x: 0, y: 0 },
    startOffset: { x: 0, y: 0 },
    startPosition: { x: 0, y: 0 },
  }

  constructor(element: HTMLElement, window: Window) {
    this.element = element
    this.window = window
    this.onUp(() => {
      this.state.active = false
    })
    this.onDown((event) => {
      const position = getPositionFromMouseEvent(event)
      this.state.active = true
      this.state.position = { ...position }
      this.state.percentPosition = getPercentagePositionFromMouseEvent(event)
      this.drag.offset = { x: 0, y: 0 }
      this.drag.startOffset = { ...this.state.offset }
      this.drag.startPosition = { ...position }
    })
    this.onMove((event) => {
      const position = getPositionFromMouseEvent(event)
      this.state.previousPosition.x = this.state.position.x
      this.state.previousPosition.y = this.state.position.y
      this.state.position.x = position.x
      this.state.position.y = position.y
      if (!this.state.active) return
      this.drag.offset.x = position.x - this.drag.startPosition.x
      this.drag.offset.y = position.y - this.drag.startPosition.y
      this.state.offset.x = this.drag.startOffset.x + this.drag.offset.x
      this.state.offset.y = this.drag.startOffset.y + this.drag.offset.y
    })
  }

  onUp(callback: (event: MouseEvent) => void): this {
    this.window.addEventListener('mouseup', callback)
    this.cleanups.push(() => {
      this.window.removeEventListener('mouseup', callback)
    })
    return this
  }

  onDown(callback: (event: MouseEvent) => void): this {
    this.element.addEventListener('mousedown', callback)
    this.cleanups.push(() => {
      this.element.removeEventListener('mousedown', callback)
    })
    return this
  }

  onMove(callback: (event: MouseEvent) => void): this {
    this.element.addEventListener('mousemove', callback)
    this.cleanups.push(() => {
      this.element.removeEventListener('mousemove', callback)
    })
    return this
  }

  getState(): PointerObserverState {
    return this.state
  }

  detach(): void {
    for (const cleanup of this.cleanups) {
      cleanup()
    }
    this.cleanups.length = 0
  }
}
