import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { brand, demo, footer } from '../content'
import { post } from '../lib/api'
import { staticDemo } from '../lib/runtime'

import './FarmFooter.css'

/* --------------------------------------------------------------------------
   Interactive flower meadow.

   Ported from the original exported footer component in this site's own bundle
   (`ue` + `le` in tUvMX4cLGNmOhSBhhXxrio0-qtmk2BUYaKvE_wiGusA.wNp_ViP3.mjs).
   The drawing code, sway physics, pointer gust and atlas slicing are kept as
   exported; only the React plumbing and the atlas path name are adapted.
   The atlas is the original exported 3 x 2 transparent flower sheet.
   -------------------------------------------------------------------------- */

// BASE_URL ends with a slash, so this is '/assets/…' at the root and
// '/cedrina-farm/assets/…' on the GitHub Pages build.
const ATLAS_SRC = `${import.meta.env.BASE_URL}assets/footer/flowers-atlas.png`

function hash(n: number) {
  const t = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return t - Math.floor(t)
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

/* Authored composition of the exported meadow.
   "x" and "size" are fractions of the canvas width, "y" is the flower
   centre measured from the top as a fraction of the canvas height, "kind"
   indexes the 3 x 2 atlas and "rotation" is in radians. It reproduces the
   reference arrangement: 27 standing blooms plus 6 low accents, overlapping
   heads, taller singles near the centre and right, lowest heads at ~65%
   height. */
type Bloom = [x: number, y: number, size: number, kind: number, rotation: number]

const COMPOSITION: Bloom[] = [
  [0.038, 0.430, 0.070, 0, -0.22],
  [0.062, 0.350, 0.076, 0, 0.18],
  [0.090, 0.255, 0.108, 4, -0.16],
  [0.125, 0.465, 0.084, 5, 0.12],
  [0.168, 0.400, 0.074, 2, -0.1],
  [0.205, 0.340, 0.084, 0, 0.22],
  [0.245, 0.555, 0.11, 3, -0.12],
  [0.295, 0.455, 0.092, 5, 0.16],
  [0.330, 0.375, 0.080, 0, 0.08],
  [0.365, 0.430, 0.088, 2, -0.18],
  [0.400, 0.570, 0.072, 4, 0.1],
  [0.445, 0.550, 0.100, 5, -0.08],
  [0.478, 0.365, 0.068, 0, 0.25],
  [0.512, 0.645, 0.088, 2, 0.14],
  [0.552, 0.480, 0.086, 1, -0.14],
  [0.575, 0.235, 0.10, 3, 0.09],
  [0.648, 0.250, 0.092, 0, -0.18],
  [0.672, 0.385, 0.092, 1, 0.1],
  [0.628, 0.475, 0.074, 4, -0.1],
  [0.718, 0.475, 0.086, 2, 0.18],
  [0.778, 0.540, 0.086, 0, -0.12],
  [0.818, 0.470, 0.080, 1, 0.08],
  [0.858, 0.525, 0.104, 4, -0.18],
  [0.898, 0.548, 0.082, 5, 0.14],
  [0.924, 0.430, 0.078, 3, -0.1],
  [0.948, 0.330, 0.092, 5, 0.18],
  [0.960, 0.465, 0.074, 1, -0.14],

  /* Low, small blooms that sit behind the standing stems and close the gaps
     in the lower band. Kept sparse and uneven so the meadow still breathes. */
  [0.018, 0.600, 0.068, 3, -0.26],
  [0.148, 0.625, 0.076, 1, 0.16],
  [0.312, 0.640, 0.078, 3, -0.14],
  [0.500, 0.605, 0.084, 0, -0.18],
  [0.690, 0.630, 0.082, 2, -0.12],
  [0.912, 0.665, 0.074, 5, 0.12],
]

type Plant = {
  x: number
  height: number
  size: number
  lean: number
  curve: number
  aspect: number
  rotation: number
  kind: number
  depth: number
  phase: number
  stiffness: number
  sway: number
  velocity: number
  head: number
  headVelocity: number
}

type Gust = {
  x: number
  power: number
  radius: number
  age: number
  speed: number
}

type MeadowOptions = {
  atlas: string
  windStrength: number
  ambientMotion: boolean
  flowerScale: number
  stemColor: string
  staticMode: boolean
}

type Meadow = {
  gust: () => void
  destroy: () => void
}

function createMeadow(canvas: HTMLCanvasElement, host: HTMLElement, opts: MeadowOptions): Meadow | null {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return null
  const a: CanvasRenderingContext2D = ctx

  let width = 1104
  let height = 400
  let dpr = 1
  let plants: Plant[] = []
  let gusts: Gust[] = []
  let image: HTMLImageElement | null = null
  let preload: HTMLImageElement | null = null
  let destroyed = false
  let visible = true
  let frame = 0
  let lastTime = 0
  let elapsed = 0
  let hasDrawn = false
  let prevPointerX = 0
  let prevPointerY = 0
  let prevPointerTime = 0
  let lastGustTime = 0
  let gustDirection = 1

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = opts.staticMode || reduceMotion.matches
  const wind = clamp(opts.windStrength, 0, 100) / 100
  const scale = clamp(opts.flowerScale, 65, 140) / 100

  const start = () => {
    if (!frame && !destroyed && visible && !document.hidden) {
      frame = requestAnimationFrame(tick)
    }
  }

  function buildPlants() {
    const narrow = width < 620
    const blooms = narrow ? COMPOSITION.filter((_, i) => i % 2 === 0) : COMPOSITION
    /* The meadow is full-bleed, so positions spread with the real canvas
       width while the blooms themselves keep their authored size: they are
       sized from a fixed 1104px design width (plus a gentle mobile boost)
       instead of being stretched with the footer. */
    const geometryUnit = narrow ? width : Math.min(width, 1104)
    const sizeUnit = narrow ? width * 1.38 : geometryUnit

    plants = blooms.map(([nx, ny, ns, kind, rotation], n) => {
      const seed = n + 7
      const size = clamp(ns * sizeUnit * scale * 1.06, 18, width * 0.24)
      const headCenterY = clamp(ny * height, size * 0.56 + 4, height - size * 0.2)
      const depth = clamp(size / (0.1 * sizeUnit), 0.4, 1)
      const lean = (hash(seed + 4) - 0.5) * (narrow ? 0.06 : 0.075) * geometryUnit
      const headX = clamp(nx * width + (hash(seed + 31) - 0.5) * geometryUnit * 0.018, size * 0.62, width - size * 0.62)

      return {
        x: headX - lean,
        height: height - headCenterY,
        size,
        lean,
        curve: (hash(seed + 15) - 0.5) * 0.05 * geometryUnit + lean * 0.12,
        aspect: 0.85 + hash(seed + 24) * 0.16,
        rotation: rotation + (hash(seed + 8) - 0.5) * 0.12,
        kind,
        depth,
        phase: hash(seed + 20) * Math.PI * 2,
        stiffness: 6 + hash(seed + 6) * 5,
        sway: 0,
        velocity: 0,
        head: 0,
        headVelocity: 0,
      }
    }).sort((a, b) => a.size - b.size)
  }

  function resize() {
    const rect = host.getBoundingClientRect()
    width = Math.max(1, host.clientWidth || rect.width)
    height = Math.max(1, host.clientHeight || rect.height)
    dpr = Math.min(window.devicePixelRatio || 1, 1.6)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    buildPlants()
    draw()
    start()
  }

  function stemControl(plant: Plant, headX: number, headY: number) {
    return [
      plant.x - plant.lean * 0.16 + plant.curve * 0.45 + plant.sway * 5,
      height + 18 - plant.height * 0.35,
      headX + plant.curve - plant.lean * 0.24 - plant.sway * 10,
      headY + plant.height * 0.29,
    ] as const
  }

  function plantPoint(plant: Plant, t: number, headX: number, headY: number) {
    const [cx1, cy1, cx2, cy2] = stemControl(plant, headX, headY)
    const inv = 1 - t
    return {
      x: inv * inv * inv * plant.x + 3 * inv * inv * t * cx1 + 3 * inv * t * t * cx2 + t * t * t * headX,
      y: inv * inv * inv * (height + 18) + 3 * inv * inv * t * cy1 + 3 * inv * t * t * cy2 + t * t * t * headY,
    }
  }

  function drawLeaf(x: number, y: number, length: number, dir: number, angle: number, alpha: number, kind: number) {
    a.save()
    a.translate(x, y)
    a.rotate(angle)
    a.scale(dir, 1)
    const narrow = kind === 0 ? 0.13 : kind === 1 ? 0.31 : 0.21
    const curve = kind === 1 ? 0.52 : 0.76

    a.globalAlpha = alpha
    a.fillStyle = opts.stemColor
    a.beginPath()
    a.moveTo(0, 0)
    a.bezierCurveTo(length * 0.25, -length * (curve * 0.32 + narrow), length * 0.7, -length * (curve * 0.65 + narrow), length, -length * curve)
    a.bezierCurveTo(length * 0.78, -length * (curve * 0.42 - narrow * 0.2), length * 0.33, length * narrow * 0.42, 0, 0)
    a.fill()

    a.save()
    a.clip()
    a.globalAlpha = alpha * 0.16
    a.fillStyle = '#B6AB86'
    a.beginPath()
    a.moveTo(0, 0)
    a.quadraticCurveTo(length * 0.54, -length * curve * 0.35, length, -length * curve)
    a.bezierCurveTo(length * 0.78, -length * (curve * 0.42 - narrow * 0.2), length * 0.33, length * narrow * 0.42, 0, 0)
    a.fill()

    a.globalAlpha = alpha * 0.39
    a.strokeStyle = '#B8AD88'
    a.lineWidth = 0.5
    a.beginPath()
    a.moveTo(1, -1)
    a.quadraticCurveTo(length * 0.54, -length * curve * 0.35, length * 0.94, -length * curve * 0.89)
    a.stroke()

    if (length > 21) {
      a.globalAlpha = alpha * 0.16
      a.lineWidth = 0.34
      for (let i = 0; i < 4; i++) {
        const t = 0.27 + i * 0.16
        const nx = length * (1.08 * t - 0.08 * t * t)
        const ny = -length * curve * (0.7 * t + 0.3 * t * t)
        a.beginPath()
        a.moveTo(nx, ny)
        a.quadraticCurveTo(nx + length * 0.035, ny - length * narrow * 0.29, nx + length * 0.1, ny - length * narrow * 0.53)
        a.moveTo(nx, ny)
        a.quadraticCurveTo(nx + length * 0.05, ny + length * narrow * 0.17, nx + length * 0.13, ny + length * narrow * 0.3)
        a.stroke()
      }
    }
    a.restore()
    a.restore()
  }

  function drawBud(plant: Plant, t: number, dir: number, headX: number, headY: number, alpha: number, seed: number) {
    const point = plantPoint(plant, t, headX, headY)
    const next = plantPoint(plant, t + 0.02, headX, headY)
    const f = clamp(Math.sqrt(width / 1104), 0.7, 1.1)
    const size = (27 + hash(plant.phase + seed + 6) * 19) * f
    const x = point.x + dir * size + plant.sway * 3
    const y = point.y - size * (0.78 + hash(plant.phase + seed + 9) * 0.4)

    a.save()
    a.globalAlpha = alpha * 0.73
    a.strokeStyle = opts.stemColor
    a.lineWidth = 0.75 * f
    a.beginPath()
    a.moveTo(point.x, point.y)
    a.bezierCurveTo(point.x + (next.x - point.x) * 2, point.y - size * 0.38, x - dir * size * 0.22, y + size * 0.3, x, y)
    a.stroke()

    const petal = (10 + hash(plant.phase + seed + 2) * 4) * f
    const angle = dir * 0.36 + plant.sway * 0.05 + plant.head * 0.035
    const colours = ['#C9C2A1', '#AA7D7B', '#9F98B2', '#C7B07B', '#C29271', '#8F5665']

    a.translate(x, y)
    a.rotate(angle)
    const gradient = a.createLinearGradient(-petal * 0.32, -petal, petal * 0.34, 0)
    gradient.addColorStop(0, opts.stemColor)
    gradient.addColorStop(0.34, colours[plant.kind])
    gradient.addColorStop(0.6, colours[plant.kind])
    gradient.addColorStop(1, opts.stemColor)
    a.fillStyle = gradient
    a.beginPath()
    a.moveTo(0, 1)
    a.bezierCurveTo(-petal * 0.42, -petal * 0.23, -petal * 0.29, -petal * 0.74, 0, -petal)
    a.bezierCurveTo(petal * 0.28, -petal * 0.75, petal * 0.42, -petal * 0.22, 0, 1)
    a.fill()

    a.fillStyle = opts.stemColor
    a.beginPath()
    a.moveTo(0, 2)
    a.lineTo(-petal * 0.38, -petal * 0.4)
    a.quadraticCurveTo(-petal * 0.06, -petal * 0.23, 0, 0)
    a.quadraticCurveTo(petal * 0.08, -petal * 0.25, petal * 0.32, -petal * 0.51)
    a.lineTo(petal * 0.16, -petal * 0.06)
    a.closePath()
    a.fill()

    a.globalAlpha = alpha * 0.37
    a.strokeStyle = '#C7B68A'
    a.lineWidth = 0.45
    a.beginPath()
    a.moveTo(0, -petal * 0.12)
    a.quadraticCurveTo(-petal * 0.11, -petal * 0.52, 0, -petal * 0.9)
    a.stroke()
    a.restore()
  }

  function drawPrimitiveHead(plant: Plant) {
    a.fillStyle = ['#D9D5BA', '#B8727C', '#ACA0C2', '#D8C67E', '#D99780', '#713B4D'][plant.kind]
    for (let i = 0; i < 7; i++) {
      a.save()
      a.rotate((i / 7) * Math.PI * 2)
      a.beginPath()
      a.ellipse(0, -plant.size * 0.18, plant.size * 0.15, plant.size * 0.22, 0, 0, Math.PI * 2)
      a.fill()
      a.restore()
    }
    a.fillStyle = '#9A7950'
    a.beginPath()
    a.arc(0, 0, plant.size * 0.075, 0, Math.PI * 2)
    a.fill()
  }

  function drawStemPlant(plant: Plant) {
    const sway = plant.sway * (19 + plant.height * 0.11)
    const headX = plant.x + plant.lean + sway
    const headY = height - plant.height + Math.abs(plant.sway) * 3
    const baseY = height + 18
    const alpha = 0.48 + plant.depth * 0.48
    const [cx1, cy1, cx2, cy2] = stemControl(plant, headX, headY)

    const gradient = a.createLinearGradient(plant.x, baseY, headX, headY)
    gradient.addColorStop(0, '#1C2920')
    gradient.addColorStop(0.35, opts.stemColor)
    gradient.addColorStop(1, opts.stemColor)

    a.globalAlpha = alpha
    a.strokeStyle = gradient
    a.lineWidth = (0.9 + plant.depth * 0.6) * Math.max(0.72, Math.sqrt(width / 1104))
    a.lineCap = 'round'
    a.beginPath()
    a.moveTo(plant.x, baseY)
    a.bezierCurveTo(cx1, cy1, cx2, cy2, headX, headY + 4)
    a.stroke()

    a.globalAlpha = alpha * 0.24
    a.strokeStyle = '#A8A07B'
    a.lineWidth = 0.42
    a.stroke()

    const leaves = 2 + (plant.depth > 0.5 && hash(plant.phase + 12) > 0.3 ? 1 : 0) + (plant.height > height * 0.72 && plant.depth > 0.8 ? 1 : 0)
    for (let i = 0; i < leaves; i++) {
      const t = 0.24 + i * 0.17 + hash(plant.phase + i) * 0.12
      const point = plantPoint(plant, t, headX, headY)
      const before = plantPoint(plant, t - 0.012, headX, headY)
      const after = plantPoint(plant, t + 0.012, headX, headY)
      const angle = Math.atan2(after.x - before.x, before.y - after.y)
      const dir = (i + Math.round(plant.phase)) % 2 ? 1 : -1
      const size = plant.size * 0.36 * (0.72 + hash(plant.phase + i + 4) * 0.56) * (0.75 + plant.depth * 0.25)
      const tilt = angle + (hash(i + plant.phase) - 0.5) * 0.54
              drawLeaf(point.x, point.y, size * 0.82, dir, tilt, alpha * 0.72, (plant.kind + i) % 3)
    }

    if (plant.depth > 0.5 && plant.height > height * 0.55 && hash(plant.phase + 16) > 0.42) {
      const buds = plant.height > height * 0.72 && hash(plant.phase + 21) > 0.65 ? 2 : 1
      for (let i = 0; i < buds; i++) {
        const dir = (Math.round(plant.phase) + i) % 2 ? 1 : -1
        const t = 0.47 + i * 0.17 + hash(plant.phase + i + 8) * 0.08
        drawBud(plant, t, dir, headX, headY, alpha, i)
      }
    }

    a.globalAlpha = 1
  }

  function drawHeadPlant(plant: Plant) {
    const sway = plant.sway * (19 + plant.height * 0.11)
    const headX = plant.x + plant.lean + sway
    const headY = height - plant.height + Math.abs(plant.sway) * 3
    const [, , cx2, cy2] = stemControl(plant, headX, headY)
    const angle = Math.atan2(headX - cx2, cy2 - headY)

    a.save()
    a.globalAlpha = 0.86 + plant.depth * 0.14
    a.translate(headX, headY)
    a.rotate(plant.rotation + angle * 0.35 + plant.sway * 0.13 + plant.head * 0.08)
    a.scale(plant.aspect, 1)

    if (image) {
      const tileW = image.naturalWidth / 3
      const tileH = image.naturalHeight / 2
      const row = Math.floor(plant.kind / 3)
      const col = plant.kind % 3
      const drawHeight = (plant.size * tileH) / tileW
      a.drawImage(image, col * tileW, row * tileH, tileW, tileH, -plant.size / 2, -drawHeight / 2, plant.size, drawHeight)
    } else {
      drawPrimitiveHead(plant)
    }
    a.restore()
    a.globalAlpha = 1
  }

  function draw() {
    a.setTransform(dpr, 0, 0, dpr, 0, 0)
    a.clearRect(0, 0, width, height)
    plants.forEach(drawStemPlant)
    plants.forEach(drawHeadPlant)

    const fade = a.createLinearGradient(0, height * 0.78, 0, height)
    fade.addColorStop(0, 'rgba(0,0,0,0)')
    fade.addColorStop(1, 'rgba(0,0,0,.68)')
    a.globalCompositeOperation = 'destination-out'
    a.fillStyle = fade
    a.fillRect(0, height * 0.78, width, height * 0.22)
    a.globalCompositeOperation = 'source-over'

    if (!hasDrawn) hasDrawn = true
  }

  function tick(time: number) {
    if (!frame) return
    frame = 0
    if (destroyed || !visible || document.hidden) return

    const liveWidth = host.clientWidth
    const liveHeight = host.clientHeight
    if (Math.abs(width - liveWidth) > 1 || Math.abs(height - liveHeight) > 1) resize()

    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 1 / 30
    lastTime = time

    let moving = false
    if (!reduced) {
      elapsed += dt
      gusts.forEach((g) => {
        g.age += dt
        g.x += g.speed * dt
        g.radius += dt * 15
      })
      gusts = gusts.filter((g) => g.age < 3.8)

      plants.forEach((plant) => {
        const ambient = opts.ambientMotion ? Math.sin(elapsed * 0.32 + plant.phase) * 0.024 + Math.sin(elapsed * 0.19 + plant.phase * 2) * 0.012 : 0
        let force = ambient

        for (const g of gusts) {
          const d = (plant.x - g.x) / g.radius
          force += Math.exp(-d * d * 1.8) * g.power * Math.exp(-g.age * 1.25) * wind
        }
        force = clamp(force, -1.25, 1.25)

        for (let i = 0; i < 3; i++) {
          const h = dt / 3
          plant.velocity += ((force - plant.sway) * plant.stiffness - plant.velocity * 2.35) * h
          plant.sway += plant.velocity * h
          const target = plant.sway - plant.velocity * 0.25
          plant.headVelocity += ((target - plant.head) * 16 - plant.headVelocity * 3.1) * h
          plant.head += plant.headVelocity * h
        }

        if (Math.abs(plant.sway) + Math.abs(plant.velocity) > 0.001) moving = true
      })
    }

    draw()
    if (!opts.staticMode && !reduced && (opts.ambientMotion || gusts.length > 0 || moving)) start()
  }

  function addGust(x: number, power: number) {
    if (reduced || wind === 0) return
    gusts.push({
      x,
      power: clamp(power, -1.7, 1.7),
      radius: Math.max(55, width * 0.115),
      age: 0,
      speed: Math.sign(power) * (40 + width * 0.045),
    })
    if (gusts.length > 14) gusts.shift()
    start()
  }

  function onPointerMove(event: PointerEvent) {
    if (reduced) return
    const rect = host.getBoundingClientRect()
    const x = ((event.clientX - rect.left) * width) / Math.max(1, rect.width)
    const y = ((event.clientY - rect.top) * height) / Math.max(1, rect.height)
    const now = performance.now()
    if (prevPointerTime > 0 && now - prevPointerTime < 180 && now - lastGustTime > 30) {
      const dt = Math.max(0.012, (now - prevPointerTime) / 1000)
      const dx = (x - prevPointerX) / dt
      const dy = (y - prevPointerY) / dt
      const speed = dx + (Math.abs(dx) < 35 ? dy * 0.25 : 0)
      if (Math.abs(speed) > 25) {
        addGust(x, clamp(speed / 620, -1.5, 1.5))
        lastGustTime = now
      }
    }
    prevPointerX = x
    prevPointerY = y
    prevPointerTime = now
  }

  function onPointerDown(event: PointerEvent) {
    if (reduced) return
    prevPointerTime = 0
    onPointerMove(event)
    if (event.pointerType === 'touch') {
      try {
        host.setPointerCapture(event.pointerId)
      } catch {
        /* ignore */
      }
    }
  }

  function onPointerLeave() {
    prevPointerTime = 0
  }

  function onGust() {
    gustDirection *= -1
    addGust(width * (gustDirection > 0 ? 0.16 : 0.84), gustDirection * 1.6)
  }

  function onReducedChange() {
    reduced = reduceMotion.matches
    gusts = []
    plants.forEach((plant) => {
      plant.sway = 0
      plant.velocity = 0
      plant.head = 0
      plant.headVelocity = 0
    })
    draw()
    start()
  }

  function onVisibility() {
    visible = !document.hidden
    lastTime = 0
    if (visible) start()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
  resizeObserver?.observe(host)

  const intersection = !opts.staticMode && typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true
        lastTime = 0
        if (visible) start()
        else {
          cancelAnimationFrame(frame)
          frame = 0
        }
      })
    : null
  intersection?.observe(host)

  if (!opts.staticMode) {
    host.addEventListener('pointermove', onPointerMove, { passive: true })
    host.addEventListener('pointerdown', onPointerDown, { passive: true })
    host.addEventListener('pointerleave', onPointerLeave)
    host.addEventListener('pointercancel', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)
    reduceMotion.addEventListener('change', onReducedChange)
  }
  window.addEventListener('resize', resize)

  if (opts.atlas) {
    const loader = new Image()
    preload = loader
    loader.crossOrigin = 'anonymous'
    loader.onload = () => {
      if (destroyed) return
      image = loader
      draw()
      start()
    }
    loader.onerror = () => {
      if (destroyed) return
      draw()
      start()
    }
    loader.src = opts.atlas
  }

  resize()
  const settle = requestAnimationFrame(resize)

  return {
    gust: onGust,
    destroy: () => {
      destroyed = true
      cancelAnimationFrame(frame)
      cancelAnimationFrame(settle)
      frame = 0
      window.removeEventListener('resize', resize)
      resizeObserver?.disconnect()
      intersection?.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerdown', onPointerDown)
      host.removeEventListener('pointerleave', onPointerLeave)
      host.removeEventListener('pointercancel', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      reduceMotion.removeEventListener('change', onReducedChange)
      if (preload) {
        preload.onload = null
        preload.onerror = null
        preload = null
      }
      image = null
      plants = []
      gusts = []
    },
  }
}

function FlowerMeadow() {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return

    const meadow = createMeadow(canvas, host, {
      atlas: ATLAS_SRC,
      windStrength: 55,
      ambientMotion: true,
      flowerScale: 110,
      stemColor: '#69705A',
      staticMode: false,
    })

    return () => meadow?.destroy()
  }, [])

  return (
    <div ref={hostRef} className="ff__meadow" aria-hidden="true">
      <canvas ref={canvasRef} className="ff__canvas" />
    </div>
  )
}

function FooterNewsletter() {
  return staticDemo ? <FooterNewsletterOff /> : <FooterNewsletterForm />
}

/** No /api/subscribe in the static build: the field is shown disabled so the
 *  meadow keeps its shape, and no address is collected. */
function FooterNewsletterOff() {
  return (
    <div className="ff__news">
      <label htmlFor="ff-newsletter-email" className="ff__sr">
        {footer.newsletterPlaceholder}
      </label>
      <div className="ff__newsrow">
        <input id="ff-newsletter-email" disabled placeholder={footer.newsletterPlaceholder} aria-describedby="ff-newsletter-off" className="ff__newsinput" />
        <button type="button" className="ff__newsbutton" disabled>
          {footer.newsletterCta}
        </button>
      </div>
      <p id="ff-newsletter-off" className="ff__newsoff">
        {demo.newsletter}
      </p>
    </div>
  )
}

function FooterNewsletterForm() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<{ s: 'idle' | 'loading' | 'done' } | { s: 'error'; msg: string }>({ s: 'idle' })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setState({ s: 'loading' })
    const result = await post('/api/subscribe', { email })
    setState(result.ok ? { s: 'done' } : { s: 'error', msg: result.error })
  }

  if (state.s === 'done') {
    return (
      <p role="status" className="ff__newsdone">
        {footer.newsletterDone}
      </p>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="ff__news">
      <label htmlFor="ff-newsletter-email" className="ff__sr">
        {footer.newsletterPlaceholder}
      </label>
      <div className="ff__newsrow">
        <input
          id="ff-newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={footer.newsletterPlaceholder}
          aria-invalid={state.s === 'error' || undefined}
          aria-describedby={state.s === 'error' ? 'ff-newsletter-error' : undefined}
          className="ff__newsinput"
        />
        <button type="submit" className="ff__newsbutton" disabled={state.s === 'loading'}>
          {footer.newsletterCta}
        </button>
      </div>
      {state.s === 'error' && (
        <p id="ff-newsletter-error" role="alert" className="ff__newserror">
          {state.msg}
        </p>
      )}
    </form>
  )
}

export function FarmFooter() {
  return (
    <footer className="ff" aria-label="Cedrina Farm footer">
      <div className="ff__inner">
        <div className="ff__top">
          <div className="ff__brand">
            <Link to="/" className="ff__identity">
              <span className="ff__signet" aria-hidden="true">
                <span className="ff__petal ff__petal--1" />
                <span className="ff__petal ff__petal--2" />
                <span className="ff__petal ff__petal--3" />
                <span className="ff__petal ff__petal--4" />
                <span className="ff__petal ff__petal--5" />
                <span className="ff__petal ff__petal--6" />
                <span className="ff__signet-center" />
              </span>
              <span className="ff__wordmark">{brand.word}</span>
            </Link>
            <p className="ff__desc">{brand.tagline}</p>
            <FooterNewsletter />
            <p className="ff__legal">{footer.legal}</p>
          </div>

          <nav className="ff__nav" aria-label="Footer navigation">
            {footer.columns.map((column) => (
              <div className="ff__col" key={column.title}>
                <h3 className="ff__coltitle">{column.title}</h3>
                <div className="ff__links">
                  {column.links.map((link) => (
                    <Link key={`${column.title}-${link.label}`} to={link.to} className="ff__link">
                      {link.label}
                    </Link>
                  ))}
                  {column.title === 'Help' && (
                    <a href={`mailto:${brand.email}`} className="ff__link">
                      {brand.email}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Full-bleed: the meadow is a direct child of the footer so it spans
          the whole footer width, while the brand and nav stay in ff__inner. */}
      <FlowerMeadow />
    </footer>
  )
}
