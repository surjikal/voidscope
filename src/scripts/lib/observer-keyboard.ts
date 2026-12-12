export type KeyboardObserverState = Record<string, boolean>

export class KeyboardObserver {
  private readonly target: Window
  private readonly state: KeyboardObserverState = {}
  private readonly cleanups: (() => void)[] = []

  constructor(target: Window) {
    this.target = target
    const handleKeyDown = (event: KeyboardEvent) => {
      this.state[event.code] = true
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      this.state[event.code] = false
    }
    const handleBlur = () => {
      for (const key of Object.keys(this.state)) {
        this.state[key] = false
      }
    }
    this.target.addEventListener('keydown', handleKeyDown)
    this.target.addEventListener('keyup', handleKeyUp)
    this.target.addEventListener('blur', handleBlur)
    this.cleanups.push(
      () => {
        this.target.removeEventListener('keydown', handleKeyDown)
      },
      () => {
        this.target.removeEventListener('keyup', handleKeyUp)
      },
      () => {
        this.target.removeEventListener('blur', handleBlur)
      },
    )
  }

  onKeyPress(callback: (event: KeyboardEvent) => void): this {
    this.target.addEventListener('keydown', callback)
    this.cleanups.push(() => {
      this.target.removeEventListener('keydown', callback)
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
