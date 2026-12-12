const extractImageUrlFromDataTransfer = (dataTransfer: DataTransfer): string | null => {
  const uriList = dataTransfer.getData('text/uri-list')
  if (uriList.length > 0) {
    const firstUri = uriList
      .split(/\r?\n/u)
      .map((line) => line.trim())
      .find((line) => line.length > 0 && !line.startsWith('#'))
    if (firstUri !== undefined) {
      return firstUri
    }
  }

  const html = dataTransfer.getData('text/html')
  if (html.length > 0) {
    const srcMatch = /<img[^>]+src=["']([^"']+)["']/iu.exec(html)
    if (srcMatch?.[1] !== undefined) {
      return srcMatch[1]
    }
  }

  const plainText = dataTransfer.getData('text/plain').trim()
  if (/^(?:https?:\/\/|data:image\/)/iu.test(plainText)) {
    return plainText
  }

  return null
}

export class ImageDropObserver {
  private readonly target: HTMLElement
  private readonly cleanups: (() => void)[] = []

  constructor(target: HTMLElement) {
    this.target = target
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

  onFileDrop(callback: (file: File) => void): this {
    this.addPreventedListener('drop', (event) => {
      const file = event.dataTransfer?.files[0]
      if (!file) {
        return
      }
      callback(file)
    })
    return this
  }

  onUrlDrop(callback: (url: string) => void): this {
    this.addPreventedListener('drop', (event) => {
      const { dataTransfer } = event
      if (!dataTransfer || dataTransfer.files.length > 0) {
        return
      }
      const url = extractImageUrlFromDataTransfer(dataTransfer)
      if (url !== null) {
        callback(url)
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
}
