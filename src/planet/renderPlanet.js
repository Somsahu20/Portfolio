import {
  BufferGeometry, Float32BufferAttribute, OrthographicCamera, Points,
  Scene, ShaderMaterial, WebGLRenderer,
} from 'three'
import fragmentShader from './planet.frag?raw'
import vertexShader from './planet.vert?raw'

// All points share a draw call. Position holds longitude, latitude and
// radius. Zero radius marks a surface point on the planet.
function createParticles() {
  const points = []
  const rows = 65
  for (let row = 1; row < rows; row++) {
    const latitude = Math.PI * (row / rows - .5)
    const count = Math.round(2 * rows * Math.cos(latitude))
    for (let col = 0; col < count; col++) {
      points.push(2 * Math.PI * col / count, latitude, 0)
    }
  }
  for (const [radius, count] of [[1.33, 225], [1.46, 310], [1.51, 270], [1.73, 178]]) {
    for (let i = 0; i < count; i++) points.push(Math.PI * 2 * i / count, 0, radius)
  }
  // A glowing satellite and its core sit on the outer orbit.
  points.push(.92, 1, 1.73, .92, 2, 1.73)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  return geometry
}

export function renderPlanet(canvas, signal) {
  const context = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false })
  if (!context || signal.aborted) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, premultipliedAlpha: false })
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const scene = new Scene()
  const uniforms = {
    longitude: { value: 0 }, axialSpin: { value: 0 }, tilt: { value: .35 }, opening: { value: .205 },
    aspect: { value: 1 }, diameter: { value: 400 },
    travel: { value: 0 }, gaze: { value: 0 },
  }
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, depthTest: false,
  })
  const geometry = createParticles()
  const field = new Points(geometry, material)
  field.frustumCulled = false
  scene.add(field)

  let frame = 0
  function draw() {
    if (frame || signal.aborted) return
    frame = requestAnimationFrame(() => {
      frame = 0
      renderer.render(scene, camera)
    })
  }
  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    const density = Math.min(devicePixelRatio, 2, 2400 / width)
    renderer.setPixelRatio(density)
    renderer.setSize(width, height, false)
    uniforms.aspect.value = width / height
    uniforms.diameter.value = height / 1.36 * density
    draw()
  }
  const resize = new ResizeObserver(fit)
  resize.observe(canvas)
  fit()
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }, { once: true })

  return (turn, tilt, travel, x, y, axialTurn = 0) => {
    uniforms.travel.value = travel
    uniforms.gaze.value = x
    uniforms.longitude.value = Math.PI * 2 * turn
    uniforms.axialSpin.value = Math.PI * 2 * axialTurn
    uniforms.tilt.value = .35 + tilt
    uniforms.opening.value = .205 + travel * .13 + y * .035
    draw()
  }
}
