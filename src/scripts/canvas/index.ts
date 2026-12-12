import * as THREE from 'three'

import { InputObservers } from '../lib/input'
import { euclideanDistance } from '../lib/math'
import type { KeyboardObserverState } from '../lib/observer-keyboard'
import type { PointerObserverState } from '../lib/observer-pointer'
import type { SizeObserverState } from '../lib/observer-size'
import { Engine } from './engine'
import { ShaderCanvasGraphics } from './graphics'
import type { ShaderSource } from './graphics'
import fragment from './passthrough.frag?raw'
import vertex from './passthrough.vert?raw'

export type ShaderUniforms = {
  resolution: THREE.IUniform<THREE.Vector2>
  imageResolution: THREE.IUniform<THREE.Vector2>
  time: THREE.IUniform<number>
  random: THREE.IUniform<number>
  pointerPosition: THREE.IUniform<THREE.Vector3>
  pointerOffset: THREE.IUniform<THREE.Vector2>
  texture: THREE.IUniform<THREE.Texture | null>
  pixelRatio: THREE.IUniform<number>
}

export class ShaderCanvas<TUniforms extends ShaderUniforms = ShaderUniforms> extends Engine {
  private readonly graphics: ShaderCanvasGraphics
  protected readonly uniforms: TUniforms
  protected observers: InputObservers | null = null
  protected el: HTMLElement | null = null
  protected points: number[] = []

  constructor(el: HTMLElement, window: Window, uniforms?: TUniforms) {
    super()
    this.uniforms = uniforms ?? this.createBaseUniforms()
    this.graphics = new ShaderCanvasGraphics(this.getShader(), this.uniforms, this.getPixelRatio())
    this.attach(el, window)
  }

  attach(el: HTMLElement, window: Window): void {
    this.detach()
    this.el = el

    const canvas = this.graphics.getElement()
    canvas.style.transition = 'filter 0.3s'
    canvas.width = 100
    canvas.height = 100
    el.append(canvas)

    this.observers = new InputObservers(el, window)
    this.points = []
    this.attachPointerObserver(this.observers)
    this.attachDropObserver(this.observers, canvas, window)
    this.attachUrlAndSizeObservers(this.observers, canvas, window)
  }

  private attachPointerObserver(observers: InputObservers): void {
    observers.pointer.onUp(() => {
      const state = observers.pointer.getState()
      if (!state.active) {
        return
      }
      const distance = euclideanDistance(state.position, state.previousPosition)
      this.points.push(distance)
      if (this.points.length > 10) {
        this.points = this.points.slice(1)
      }
    })
  }

  private attachDropObserver(
    observers: InputObservers,
    canvas: HTMLCanvasElement,
    window: Window,
  ): void {
    observers.drop
      .onDragOver(() => {})
      .onDragEnter(() => {
        canvas.style.filter = 'blur(20px)'
      })
      .onDragLeave(() => {
        canvas.style.filter = 'blur(0px)'
      })
      .onFileDrop((file) => {
        canvas.style.filter = 'blur(0px)'
        void this.setImageFromFile(file)
      })
      .onUrlDrop((url) => {
        canvas.style.filter = 'blur(0px)'
        const nextHash = `#${url}`
        if (window.location.hash === nextHash) {
          void this.setImage(url)
        } else {
          window.location.hash = nextHash
        }
      })
  }

  private attachUrlAndSizeObservers(
    observers: InputObservers,
    canvas: HTMLCanvasElement,
    window: Window,
  ): void {
    observers.url.onUrlChange(() => {
      const imageUrl = window.location.hash.slice(1)
      if (imageUrl.length === 0) {
        return
      }
      void this.setImage(imageUrl)
    })

    observers.size.onResize(({ width, height }) => {
      canvas.width = width
      canvas.height = height
    })
  }

  getShader(): ShaderSource {
    return { vertex, fragment }
  }

  protected createBaseUniforms(): TUniforms {
    throw new Error('Subclasses with custom uniforms must pass uniforms to super().')
  }

  protected static buildBaseUniforms(pixelRatio: number): ShaderUniforms {
    return {
      resolution: { value: new THREE.Vector2(0, 0) },
      imageResolution: { value: new THREE.Vector2(0, 0) },
      time: { value: 0 },
      random: { value: Math.random() },
      pointerPosition: { value: new THREE.Vector3(0, 0, 0) },
      pointerOffset: { value: new THREE.Vector2(0, 0) },
      texture: { value: null },
      pixelRatio: { value: pixelRatio },
    }
  }

  getPixelRatio(): number {
    return window.devicePixelRatio || 1
  }

  override render(): void {
    this.graphics.render()
  }

  override update(): void {
    if (this.observers) {
      this.updateSize(this.observers.size.getState())
      this.updateKeyboard(this.observers.keyboard.getState())
      this.updatePointer(this.observers.pointer.getState())
    }
    this.updateTime(this.delta.current)
  }

  updateTime(timeDelta: number): void {
    this.uniforms.time.value += timeDelta
  }

  updatePointer(pointer: PointerObserverState): void {
    this.uniforms.pointerOffset.value.x = pointer.offset.x
    this.uniforms.pointerOffset.value.y = pointer.offset.y
    this.uniforms.pointerPosition.value.x = pointer.position.x
    this.uniforms.pointerPosition.value.y = pointer.position.y
    this.uniforms.pointerPosition.value.z = pointer.active ? 0 : 1
  }

  updateKeyboard(_state: KeyboardObserverState): void {}

  updateSize(state: SizeObserverState): void {
    this.graphics.setSize(state.width, state.height)
    this.uniforms.resolution.value.set(state.width, state.height)
  }

  detach(): void {
    const canvas = this.graphics.getElement()
    if (this.el?.contains(canvas) === true) {
      canvas.remove()
    }
    this.observers?.detach()
    this.observers = null
    this.el = null
  }

  async setImage(imageUrl: string): Promise<void> {
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')
    const texture = await loader.loadAsync(imageUrl)
    this.setTexture(texture)
  }

  async setImageFromFile(file: File): Promise<void> {
    const objectUrl = URL.createObjectURL(file)
    try {
      await this.setImage(objectUrl)
    } finally {
      URL.revokeObjectURL(objectUrl)
    }
  }

  setTexture(texture: THREE.Texture): void {
    const image: unknown = texture.image
    if (
      !(image instanceof HTMLImageElement) ||
      image.naturalWidth === 0 ||
      image.naturalHeight === 0
    ) {
      texture.dispose()
      throw new Error('Cannot bind WebGL texture: image is not loaded.')
    }

    this.uniforms.texture.value?.dispose()

    texture.anisotropy = 1
    texture.format = THREE.RGBAFormat
    texture.minFilter = THREE.LinearMipmapLinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.needsUpdate = true
    texture.generateMipmaps = true
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping

    this.uniforms.texture.value = texture
    this.uniforms.imageResolution.value.set(image.naturalWidth, image.naturalHeight)
  }
}
