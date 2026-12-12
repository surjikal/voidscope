export interface ImageDropObserverOptions {
  timeout?: number
}

const DEFAULT_TIMEOUT_MS = 10_000

export class ImageDropObserver {
  private readonly target: HTMLElement
  private readonly timeoutMs: number
  private readonly cleanups: (() => void)[] = []

  constructor(target: HTMLElement, options?: ImageDropObserverOptions) {
    this.target = target
    this.timeoutMs = options?.timeout ?? DEFAULT_TIMEOUT_MS
  }

  onDragEnter(callback: (event: DragEvent) => void): this {
    this.addPreventedListener('dragenter', callback)
    return this
  }

  onDragOver(callback: (event: DragEvent) => void): this {
    this.addPreventedListener('dragover', callback)
    return this
  }

  onDragLeave(callback: (event: DragEvent) => void): this {
    this.addPreventedListener('dragleave', callback)
    return this
  }

  onFileDrop(callback: (dataUrl: string) => void): this {
    this.addPreventedListener('drop', (event) => {
      const file = event.dataTransfer?.files[0]
      if (!file) {
        return
      }
      void this.readFile(file).then(callback)
    })
    return this
  }

  onUrlDrop(callback: (url: string) => void): this {
    this.addPreventedListener('drop', (event) => {
      const item = event.dataTransfer?.items[0]
      if (item?.kind === 'string') {
        item.getAsString(callback)
      }
    })
    return this
  }

  detach(): void {
    for (const cleanup of this.cleanups) {
      cleanup()
    }
    this.cleanups.length = 0
  }

  private addPreventedListener(
    eventName: 'dragenter' | 'dragover' | 'dragleave' | 'drop',
    callback: (event: DragEvent) => void,
  ): void {
    const handler = (event: DragEvent) => {
      event.preventDefault()
      event.stopPropagation()
      callback(event)
    }
    this.target.addEventListener(eventName, handler, false)
    this.cleanups.push(() => {
      this.target.removeEventListener(eventName, handler, false)
    })
  }

  private readFile(file: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      let settled = false
      const timer = setTimeout(() => {
        if (settled) {
          return
        }
        settled = true
        reject(new Error('Read file timeout.'))
      }, this.timeoutMs)

      reader.addEventListener('load', () => {
        if (settled) {
          return
        }
        settled = true
        clearTimeout(timer)
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          reject(new Error('Expected file reader result to be a string.'))
        }
      })

      reader.addEventListener('error', () => {
        if (settled) {
          return
        }
        settled = true
        clearTimeout(timer)
        reject(reader.error ?? new Error('Failed to read dropped file.'))
      })

      reader.readAsDataURL(file)
    })
  }
}
