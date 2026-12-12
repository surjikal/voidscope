export type KeyboardObserverState = Record<string, boolean>

export class KeyboardObserver {
  private readonly element: HTMLElement
  private readonly state: KeyboardObserverState = {}
  private readonly cleanups: (() => void)[] = []

  constructor(element: HTMLElement) {
    this.element = element
    const handleKeyDown = (event: KeyboardEvent) => {
      this.state[event.code] = true
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      this.state[event.code] = false
    }
    this.element.addEventListener('keydown', handleKeyDown)
    this.element.addEventListener('keyup', handleKeyUp)
    this.cleanups.push(
      () => {
        this.element.removeEventListener('keydown', handleKeyDown)
      },
      () => {
        this.element.removeEventListener('keyup', handleKeyUp)
      },
    )
  }

  onKeyPress(callback: (event: KeyboardEvent) => void): this {
    this.element.addEventListener('keydown', callback)
    this.cleanups.push(() => {
      this.element.removeEventListener('keydown', callback)
    })
    return this
  }

  getState(): KeyboardObserverState {
    return this.state
  }

  detach(): void {
    for (const cleanup of this.cleanups) {
      cleanup()
    }
    this.cleanups.length = 0
  }
}
