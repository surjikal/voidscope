export abstract class Engine {
  private animationTimer: number | null = null
  private readonly framerates = [1, 30, 60, 120] as const
  private readonly counters: Record<number, number> = {}
  private readonly clock = {
    current: Date.now(),
    previous: Date.now(),
  }
  protected readonly fps: Record<number, boolean> = {}
  protected readonly delta = { current: 0, previous: 0, diff: 0 }

  constructor() {
    for (const framerate of this.framerates) {
      this.counters[framerate] = 0
      this.fps[framerate] = false
    }
  }

  start(): void {
    this.clock.current = Date.now()
    this.clock.previous = Date.now()
    this.loop()
  }

  stop(): void {
    if (this.animationTimer !== null) {
      cancelAnimationFrame(this.animationTimer)
      this.animationTimer = null
    }
  }

  protected abstract render(): void
  protected abstract update(): void

  protected tick(): void {
    this.clock.previous = this.clock.current
    this.clock.current = Date.now()
    const diff = this.clock.current - this.clock.previous

    for (const key of this.framerates) {
      const timer = this.counters[key] ?? 0
      const triggered = timer > (1 / key) * 1000
      this.counters[key] = triggered ? 0 : timer + diff
      this.fps[key] = triggered
    }

    try {
      this.update()
    } catch (error) {
      this.stop()
      throw error
    }

    try {
      this.render()
    } catch (error) {
      this.stop()
      throw error
    }
  }

  protected loop(): void {
    this.tick()
    this.animationTimer = requestAnimationFrame(() => {
      this.loop()
    })
  }
}
