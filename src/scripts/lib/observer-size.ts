import type { Rectangle } from './math'

export type SizeObserverState = Rectangle

export class SizeObserver {
  private readonly observer: ResizeObserver
  private readonly callbacks: ((rect: SizeObserverState) => void)[] = []
  private readonly state: SizeObserverState

  constructor(target: HTMLElement) {
    this.state = {
      width: target.offsetWidth,
      height: target.offsetHeight,
    }
    this.observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (!rect) {
        return
      }
      this.state.width = rect.width
      this.state.height = rect.height
      for (const callback of this.callbacks) {
        callback({ width: rect.width, height: rect.height })
      }
    })
    this.observer.observe(target)
  }

  onResize(callback: (rect: SizeObserverState) => void): this {
    this.callbacks.push(callback)
    return this
  }

  getState(): SizeObserverState {
    return this.state
  }

  detach(): void {
    this.callbacks.length = 0
    this.observer.disconnect()
  }
}
