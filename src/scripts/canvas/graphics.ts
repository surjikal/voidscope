import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass'

export interface ShaderSource {
  vertex: string
  fragment: string
}

export class ShaderCanvasGraphics {
  private readonly camera: THREE.OrthographicCamera
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene: THREE.Scene
  readonly composer: EffectComposer

  constructor(
    shader: ShaderSource,
    uniforms: Record<string, THREE.IUniform<unknown>>,
    pixelRatio = 1,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      depth: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(pixelRatio)
    this.renderer.setClearColor(0xffffff, 0)

    this.composer = new EffectComposer(this.renderer)

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.camera.position.z = 1

    this.scene = new THREE.Scene()
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.RawShaderMaterial({
        uniforms,
        vertexShader: shader.vertex,
        fragmentShader: shader.fragment,
      }),
    )
    this.scene.add(mesh)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
  }

  render(): void {
    this.composer.render()
  }

  getElement(): HTMLCanvasElement {
    const canvas = this.renderer.domElement
    canvas.setAttribute('tabindex', '-1')
    canvas.width = 0
    canvas.height = 0
    return canvas
  }

  setSize(width: number, height: number): void {
    this.renderer.setSize(width, height)
    this.composer.setSize(width, height)
  }
}
