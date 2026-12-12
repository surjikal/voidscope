import imageCity from './images/bg/city.webp'
import { KaleidoscopeShader } from './scripts/kaleidoscope'

const defaultImage = imageCity
const hashImage = window.location.hash.slice(1)
const initialImage = hashImage.length > 0 ? hashImage : defaultImage

const shader = new KaleidoscopeShader(document.body, window)
await shader.setImage(initialImage)
shader.start()
