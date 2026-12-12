import { Vector2 } from 'three'
import type { IUniform } from 'three'

import { ShaderCanvas } from '../canvas'
import type { ShaderUniforms } from '../canvas'
import type { ShaderSource } from '../canvas/graphics'
import type { KeyboardObserverState } from '../lib/observer-keyboard'
import fragment from './kaleidoscope.frag?raw'
import vertex from './kaleidoscope.vert?raw'

type KaleidoscopeUniforms = ShaderUniforms & {
  axis: IUniform<number>
  zoom: IUniform<Vector2>
  frame: IUniform<Vector2>
  stretch: IUniform<Vector2>
  speed: IUniform<Vector2>
}

export class KaleidoscopeShader extends ShaderCanvas<KaleidoscopeUniforms> {
  running = true
  pointerSpeed = 0
  friction = 0.000_000_5

  constructor(el: HTMLElement, window: Window) {
    super(el, window, {
      ...ShaderCanvas.buildBaseUniforms(window.devicePixelRatio || 1),
      axis: { value: 12 },
      zoom: { value: new Vector2(1, 1) },
      frame: { value: new Vector2(0, 0) },
      stretch: { value: new Vector2(0, 0.65) },
      speed: { value: new Vector2(-0.0002, 0.000_05) },
    })
    this.observers?.keyboard.onKeyPress((event) => {
      this.onKeyPress(event)
    })
  }

  override getShader(): ShaderSource {
    return { vertex, fragment }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === ' ') {
      this.running = !this.running
    }
  }

  private getSpeed(speed: number, friction: number): number {
    if (Math.abs(speed) <= friction) {
      return 0
    }
    const signedFriction = speed > 0 ? friction : -friction
    return speed - signedFriction
  }

  override update(): void {
    super.update()

    const keyboard = this.observers?.keyboard.getState()
    const isMoving =
      keyboard?.['ArrowUp'] === true ||
      keyboard?.['ArrowDown'] === true ||
      keyboard?.['ArrowLeft'] === true ||
      keyboard?.['ArrowRight'] === true

    const friction = isMoving ? this.friction : 0

    if (!isMoving && this.running) {
      const { x, y } = this.uniforms.speed.value
      this.uniforms.speed.value.x = this.getSpeed(x, friction)
      this.uniforms.speed.value.y = this.getSpeed(y, friction)
    }

    const pointer = this.observers?.pointer.getState()

    if (pointer?.active !== true) {
      this.uniforms.frame.value.x += this.running || isMoving ? this.uniforms.speed.value.x : 0
      this.uniforms.frame.value.y += this.running || isMoving ? this.uniforms.speed.value.y : 0
    }
  }

  override updateKeyboard(state: KeyboardObserverState): void {
    this.updateStretch(state)
    this.updateAxisFromKeyboardState(state)
    this.updateZoomFromKeyboardState(state)
    this.updateSpeedFromKeyboardState(state)
  }

  updateAxisFromKeyboardState(state: KeyboardObserverState): void {
    if (state['ShiftLeft'] === true) {
      return
    }
    let value = this.uniforms.axis.value

    if (state['KeyQ'] === true) {
      value += 0.1
    }
    if (state['KeyE'] === true) {
      value = Math.max(2, value - 0.1)
    }

    this.uniforms.axis.value = value
  }

  updateStretch(state: KeyboardObserverState): void {
    let value = this.uniforms.stretch.value.y
    if (state['KeyD'] === true) {
      value += 0.01
    }
    if (state['KeyA'] === true) {
      value = Math.abs(value - 0.01)
    }
    this.uniforms.stretch.value.y = value
  }

  updateZoomFromKeyboardState(state: KeyboardObserverState): void {
    const increment = state['ShiftLeft'] === true ? 0.1 : 0.01
    let value = this.uniforms.zoom.value.x
    if (state['KeyW'] === true) {
      value -= increment
    }
    if (state['KeyS'] === true) {
      value += increment
    }
    this.uniforms.zoom.value.x = value
    this.uniforms.zoom.value.y = value
  }

  updateSpeedFromKeyboardState(state: KeyboardObserverState): void {
    if (!this.running) {
      return
    }
    const increment = state['ShiftLeft'] === true ? 0.0002 : 0.000_05

    let speedX = this.uniforms.speed.value.x
    if (state['ArrowRight'] === true) {
      speedX -= increment
    }
    if (state['ArrowLeft'] === true) {
      speedX += increment
    }
    this.uniforms.speed.value.x = speedX

    let speedY = this.uniforms.speed.value.y
    if (state['ArrowUp'] === true) {
      speedY -= increment
    }
    if (state['ArrowDown'] === true) {
      speedY += increment
    }
    this.uniforms.speed.value.y = speedY
  }
}
