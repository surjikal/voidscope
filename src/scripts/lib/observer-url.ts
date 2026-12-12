export class URLObserver {
  private readonly target: Window
  private readonly cleanups: (() => void)[] = []

  constructor(target: Window) {
    this.target = target
  }

  onUrlChange(callback: (event: HashChangeEvent) => void): this {
    this.target.addEventListener('hashchange', callback)
    this.cleanups.push(() => {
      this.target.removeEventListener('hashchange', callback)
    })
    return this
  }

  detach(): void {
    for (const cleanup of this.cleanups) {
      cleanup()
    }
    this.cleanups.length = 0
  }
}
