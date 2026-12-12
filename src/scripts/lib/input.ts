import { ImageDropObserver } from './observer-drop'
import { KeyboardObserver } from './observer-keyboard'
import { PointerObserver } from './observer-pointer'
import { SizeObserver } from './observer-size'
import { URLObserver } from './observer-url'

export class InputObservers {
  readonly url: URLObserver
  readonly keyboard: KeyboardObserver
  readonly pointer: PointerObserver
  readonly size: SizeObserver
  readonly drop: ImageDropObserver

  constructor(el: HTMLElement, window: Window) {
    this.url = new URLObserver(window)
    this.keyboard = new KeyboardObserver(window)
    this.pointer = new PointerObserver(el, window)
    this.drop = new ImageDropObserver(el)
    this.size = new SizeObserver(el)
  }

  detach(): void {
    this.url.detach()
    this.keyboard.detach()
    this.pointer.detach()
    this.drop.detach()
    this.size.detach()
  }
}
