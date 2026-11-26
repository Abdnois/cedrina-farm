/*
  The original "Wind garden" canvas component from the Serein / Interactive
  Footer Framer export. The drawing routine is ported from the exported
  component and uses the original six-head flower atlas (3 x 2 grid) that the
  export loaded from Framer. It draws the stems, leaves, buds and photographic
  flower heads, with pointer gusts, ambient wind and reduced-motion support.
*/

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

type Gust = { x: number; power: number; radius: number; age: number; speed: number }

export type FlowerGardenOptions = {
  atlas: string
  density?: number
  windStrength?: number
  flowerScale?: number
  stemColor?: string
  ambientMotion?: boolean
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

/** Stable pseudo-random value for a plant/phase index. */
const hash = (value: number) => {
  const n = Math.sin(value * 127.1 + 311.7) * 43758.5453
  return n - Math.floor(n)
}

const KINDS = [0, 4, 1, 2, 0, 3, 1, 5, 2, 0, 4, 1, 0, 2, 5, 3, 1, 0, 4, 2, 1, 0, 3, 4, 2, 0, 1, 5, 0, 2, 4, 1]

export function createFlowerGarden(canvas: HTMLCanvasElement, host: HTMLElement, options: FlowerGardenOptions) {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return { destroy() {}, gust() {} }

  let width = 1104
  let height = 400
  let dpr = 1
  let plants: Plant[] = []
  let gusts: Gust[] = []
  let image: HTMLImageElement | null = null
  let loader: HTMLImageElement | null = null
  let destroyed = false
  let inView = true
  let visible = !document.hidden
  let raf = 0
  let lastTs = 0
  let elapsed = 0
  let needsDraw = true
  let pointerX = 0
  let pointerY = 0
  let pointerAt = 0
  let lastGustAt = 0
  let gustDirection = 1

  const density = clamp(Math.round(options.density ?? 20), 12, 32)
  const wind = clamp(options.windStrength ?? 55, 0, 100) / 100
  const flowerScale = clamp(options.flowerScale ?? 110, 65, 140) / 100
  const stemColor = options.stemColor ?? '#69705A'
  const ambient = options.ambientMotion ?? true
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduce = reduceQuery.matches

  const start = () => {
    if (!raf && !destroyed && inView && visible) raf = requestAnimationFrame(tick)
  }

  const buildPlants = () => {
    const count = width < 540 ? clamp(Math.round(density * 0.48), 8, 12) : Math.max(12, Math.round(density * (Math.min(width, 1440) / 1104) ** 0.68))
    const scaleBase = clamp(Math.sqrt(width / 1104), 0.66, 1.15)
    const spacing = width / count
    plants = Array.from({ length: count }, (_, index) => {
      const seed = index + 7
      const depth = index % 3 === 0 ? 0.28 : index % 3 === 1 ? 0.62 : 1
      const size = (66 + hash(seed + 31) * 46 + depth * 22) * scaleBase * flowerScale
      const offset = (hash(seed) - 0.5) * 0.42 + Math.sin(index * 1.47) * 0.13
      const xBase = clamp((index + 0.5 + offset) * spacing, size * 0.25, width - size * 0.25)
      const lean = (hash(seed + 4) - 0.5) * 80 * scaleBase
      const curve = (hash(seed + 15) - 0.5) * 48 * scaleBase + lean * 0.12
      const wiggle = 0.035 * Math.sin(index * 0.91) + 0.04 * Math.cos(index * 0.39)
      const heightRatio = 0.43 + hash(seed + 12) * 0.38 + wiggle + (depth < 0.5 ? 0.08 : 0)
      return {
        x: xBase - lean,
        height: Math.min(height - size * 0.61 - 9, Math.max(height * 0.35, height * heightRatio)),
        size,
        lean,
        curve,
        aspect: 0.82 + hash(seed + 24) * 0.2,
        rotation: (hash(seed + 8) - 0.5) * 0.68,
        kind: KINDS[index % KINDS.length],
        depth,
        phase: hash(seed + 20) * Math.PI * 2,
        stiffness: 6 + hash(seed + 6) * 5,
        sway: 0,
        velocity: 0,
        head: 0,
        headVelocity: 0,
      }
    }).sort((a, b) => a.depth - b.depth)
  }

  const resize = () => {
    const rect = host.getBoundingClientRect()
    width = Math.max(1, host.clientWidth || rect.width)
    height = Math.max(1, host.clientHeight || rect.height)
    dpr = Math.min(window.devicePixelRatio || 1, 1.6)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    buildPlants()
    needsDraw = true
    lastTs = 0
    // Paint once immediately so the bed is never left blank while the part is
    // out of view or a frame is pending.
    draw()
    start()
  }

  const controls = (plant: Plant, tipX: number, tipY: number) =>
    [
      plant.x - plant.lean * 0.16 + plant.curve * 0.45 + plant.sway * 5,
      height + 18 - plant.height * 0.35,
      tipX + plant.curve - plant.lean * 0.24 - plant.sway * 10,
      tipY + plant.height * 0.29,
    ] as const

  const pointAt = (plant: Plant, t: number, tipX: number, tipY: number) => {
    const [c1x, c1y, c2x, c2y] = controls(plant, tipX, tipY)
    const mt = 1 - t
    const baseY = height + 18
    return {
      x: mt ** 3 * plant.x + 3 * mt ** 2 * t * c1x + 3 * mt * t ** 2 * c2x + t ** 3 * tipX,
      y: mt ** 3 * baseY + 3 * mt ** 2 * t * c1y + 3 * mt * t ** 2 * c2y + t ** 3 * tipY,
    }
  }

  // A leaf: a filled, slightly folded blade with a lighter midrib and veins.
  const drawLeaf = (x: number, y: number, length: number, side: number, angle: number, alpha: number, tone: number) => {
    const low = tone === 0 ? 0.13 : tone === 1 ? 0.31 : 0.21
    const up = tone === 1 ? 0.52 : 0.76
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(side, 1)
    ctx.globalAlpha = alpha
    ctx.fillStyle = stemColor
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(length * 0.25, -length * (up * 0.32 + low), length * 0.7, -length * (up * 0.65 + low), length, -length * up)
    ctx.bezierCurveTo(length * 0.78, -length * (up * 0.42 - low * 0.2), length * 0.33, length * low * 0.42, 0, 0)
    ctx.fill()

    ctx.save()
    ctx.clip()
    ctx.globalAlpha = alpha * 0.16
    ctx.fillStyle = '#B6AB86'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(length * 0.54, -length * up * 0.35, length, -length * up)
    ctx.bezierCurveTo(length * 0.78, -length * (up * 0.42 - low * 0.2), length * 0.33, length * low * 0.42, 0, 0)
    ctx.fill()

    ctx.globalAlpha = alpha * 0.39
    ctx.strokeStyle = '#B8AD88'
    ctx.lineWidth = 0.5
    ctx.beginPath()
    ctx.moveTo(1, -1)
    ctx.quadraticCurveTo(length * 0.54, -length * up * 0.35, length * 0.94, -length * up * 0.89)
    ctx.stroke()

    if (length > 21) {
      ctx.globalAlpha = alpha * 0.16
      ctx.lineWidth = 0.34
      for (let i = 0; i < 4; i += 1) {
        const t = 0.27 + i * 0.16
        const nx = length * (1.08 * t - 0.08 * t * t)
        const ny = -length * up * (0.7 * t + 0.3 * t * t)
        ctx.beginPath()
        ctx.moveTo(nx, ny)
        ctx.quadraticCurveTo(nx + length * 0.035, ny - length * low * 0.29, nx + length * 0.1, ny - length * low * 0.53)
        ctx.moveTo(nx, ny)
        ctx.quadraticCurveTo(nx + length * 0.05, ny + length * low * 0.17, nx + length * 0.13, ny + length * low * 0.3)
        ctx.stroke()
      }
    }
    ctx.restore()
    ctx.restore()
  }

  // A closed bud on a side stem.
  const drawBud = (plant: Plant, t: number, side: number, tipX: number, tipY: number, alpha: number, index: number) => {
    const point = pointAt(plant, t, tipX, tipY)
    const ahead = pointAt(plant, t + 0.02, tipX, tipY)
    const scale = clamp(Math.sqrt(width / 1104), 0.7, 1.1)
    const stemLength = (27 + hash(plant.phase + index + 6) * 19) * scale
    const bx = point.x + side * stemLength + plant.sway * 3
    const by = point.y - stemLength * (0.78 + hash(plant.phase + index + 9) * 0.4)

    ctx.save()
    ctx.globalAlpha = alpha * 0.73
    ctx.strokeStyle = stemColor
    ctx.lineWidth = 0.75 * scale
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
    ctx.bezierCurveTo(point.x + (ahead.x - point.x) * 2, point.y - stemLength * 0.38, bx - side * stemLength * 0.22, by + stemLength * 0.3, bx, by)
    ctx.stroke()

    const size = (10 + hash(plant.phase + index + 2) * 4) * scale
    const rotation = side * 0.36 + plant.sway * 0.05 + plant.head * 0.035
    const colors = ['#C9C2A1', '#AA7D7B', '#9F98B2', '#C7B07B', '#C29271', '#8F5665']
    ctx.translate(bx, by)
    ctx.rotate(rotation)
    const grad = ctx.createLinearGradient(-size * 0.32, -size, size * 0.34, 0)
    grad.addColorStop(0, stemColor)
    grad.addColorStop(0.34, colors[plant.kind])
    grad.addColorStop(0.6, colors[plant.kind])
    grad.addColorStop(1, stemColor)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(0, 1)
    ctx.bezierCurveTo(-size * 0.42, -size * 0.23, -size * 0.29, -size * 0.74, 0, -size)
    ctx.bezierCurveTo(size * 0.28, -size * 0.75, size * 0.42, -size * 0.22, 0, 1)
    ctx.fill()

    ctx.fillStyle = stemColor
    ctx.beginPath()
    ctx.moveTo(0, 2)
    ctx.lineTo(-size * 0.38, -size * 0.4)
    ctx.quadraticCurveTo(-size * 0.06, -size * 0.23, 0, 0)
    ctx.quadraticCurveTo(size * 0.08, -size * 0.25, size * 0.32, -size * 0.51)
    ctx.lineTo(size * 0.16, -size * 0.06)
    ctx.closePath()
    ctx.fill()

    ctx.globalAlpha = alpha * 0.37
    ctx.strokeStyle = '#C7B68A'
    ctx.lineWidth = 0.45
    ctx.beginPath()
    ctx.moveTo(0, -size * 0.12)
    ctx.quadraticCurveTo(-size * 0.11, -size * 0.52, 0, -size * 0.9)
    ctx.stroke()
    ctx.restore()
  }

  // Fallback flower used only until the atlas image has loaded.
  const drawFallbackHead = (plant: Plant) => {
    const colors = ['#D9D5BA', '#B8727C', '#ACA0C2', '#D8C67E', '#D99780', '#713B4D']
    ctx.fillStyle = colors[plant.kind]
    for (let i = 0; i < 7; i += 1) {
      ctx.save()
      ctx.rotate((i / 7) * Math.PI * 2)
      ctx.beginPath()
      ctx.ellipse(0, -plant.size * 0.18, plant.size * 0.15, plant.size * 0.22, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = '#9A7950'
    ctx.beginPath()
    ctx.arc(0, 0, plant.size * 0.075, 0, Math.PI * 2)
    ctx.fill()
  }

  const drawStem = (plant: Plant) => {
    const swayOffset = plant.sway * (19 + plant.height * 0.11)
    const tipX = plant.x + plant.lean + swayOffset
    const tipY = height - plant.height + Math.abs(plant.sway) * 3
    const baseY = height + 18
    const alpha = 0.48 + plant.depth * 0.48
    const [c1x, c1y, c2x, c2y] = controls(plant, tipX, tipY)

    const grad = ctx.createLinearGradient(plant.x, baseY, tipX, tipY)
    grad.addColorStop(0, '#1C2920')
    grad.addColorStop(0.35, stemColor)
    grad.addColorStop(1, stemColor)
    ctx.globalAlpha = alpha
    ctx.strokeStyle = grad
    ctx.lineWidth = (1.05 + plant.depth * 0.75) * Math.max(0.72, Math.sqrt(width / 1104))
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(plant.x, baseY)
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tipX, tipY + 4)
    ctx.stroke()

    ctx.globalAlpha = alpha * 0.24
    ctx.strokeStyle = '#A8A07B'
    ctx.lineWidth = 0.42
    ctx.stroke()

    const leafCount = 2 + (plant.depth > 0.5 && hash(plant.phase + 12) > 0.3 ? 1 : 0) + (plant.height > height * 0.72 && plant.depth > 0.8 ? 1 : 0)
    for (let i = 0; i < leafCount; i += 1) {
      const t = 0.24 + i * 0.17 + hash(plant.phase + i) * 0.12
      const at = pointAt(plant, t, tipX, tipY)
      const before = pointAt(plant, t - 0.012, tipX, tipY)
      const after = pointAt(plant, t + 0.012, tipX, tipY)
      const tangent = Math.atan2(after.x - before.x, before.y - after.y)
      const side = (i + Math.round(plant.phase)) % 2 ? 1 : -1
      const length = (17 + plant.height * 0.065) * (0.72 + hash(plant.phase + i + 4) * 0.56) * (0.75 + plant.depth * 0.25)
      const angle = tangent + (hash(i + plant.phase) - 0.5) * 0.54
      drawLeaf(at.x, at.y, length, side, angle, alpha * 0.73, (plant.kind + i) % 3)
    }

    // A few taller plants carry small side buds above the leaves.
    if (plant.depth > 0.5 && plant.height > height * 0.55 && hash(plant.phase + 16) > 0.42) {
      const budCount = plant.height > height * 0.72 && hash(plant.phase + 21) > 0.65 ? 2 : 1
      for (let i = 0; i < budCount; i += 1) {
        const side = (Math.round(plant.phase) + i) % 2 ? 1 : -1
        drawBud(plant, 0.47 + i * 0.17 + hash(plant.phase + i + 8) * 0.08, side, tipX, tipY, alpha, i)
      }
    }
    ctx.globalAlpha = 1
  }

  const drawHead = (plant: Plant) => {
    const swayOffset = plant.sway * (19 + plant.height * 0.11)
    const tipX = plant.x + plant.lean + swayOffset
    const tipY = height - plant.height + Math.abs(plant.sway) * 3
    const [, , c2x, c2y] = controls(plant, tipX, tipY)
    const leanAngle = Math.atan2(tipX - c2x, c2y - tipY)

    ctx.save()
    ctx.globalAlpha = plant.depth < 0.5 ? 0.75 : plant.depth < 0.8 ? 0.91 : 1
    ctx.translate(tipX, tipY)
    ctx.rotate(plant.rotation + leanAngle * 0.35 + plant.sway * 0.13 + plant.head * 0.08)
    ctx.scale(plant.aspect, 1)

    if (image) {
      const cellW = image.naturalWidth / 3
      const cellH = image.naturalHeight / 2
      const row = Math.floor(plant.kind / 3)
      const col = plant.kind % 3
      const drawH = (plant.size * cellH) / cellW
      ctx.drawImage(image, col * cellW, row * cellH, cellW, cellH, -plant.size / 2, -drawH / 2, plant.size, drawH)
    } else {
      drawFallbackHead(plant)
    }
    ctx.restore()
    ctx.globalAlpha = 1
  }

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    plants.forEach(drawStem)
    plants.forEach(drawHead)

    // Let the bottom of the stems dissolve into the footer background, as in
    // the exported component.
    const fade = ctx.createLinearGradient(0, height * 0.78, 0, height)
    fade.addColorStop(0, 'rgba(0,0,0,0)')
    fade.addColorStop(1, 'rgba(0,0,0,.68)')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = fade
    ctx.fillRect(0, height * 0.78, width, height * 0.22)
    ctx.globalCompositeOperation = 'source-over'
  }

  const tick = (timestamp: number) => {
    raf = 0
    if (destroyed || !inView || !visible) return
    const dt = lastTs ? Math.min((timestamp - lastTs) / 1000, 0.05) : 1 / 30
    if (!needsDraw && dt < 1 / 30) {
      start()
      return
    }
    lastTs = timestamp
    needsDraw = false

    let moving = false
    if (!reduce) {
      elapsed += dt
      gusts.forEach((gust) => {
        gust.age += dt
        gust.x += gust.speed * dt
        gust.radius += dt * 15
      })
      gusts = gusts.filter((gust) => gust.age < 3.8)

      plants.forEach((plant) => {
        let force = ambient ? Math.sin(elapsed * 0.32 + plant.phase) * 0.024 + Math.sin(elapsed * 0.19 + plant.phase * 2) * 0.012 : 0
        for (const gust of gusts) {
          const n = (plant.x - gust.x) / gust.radius
          force += Math.exp(-n * n * 1.8) * gust.power * Math.exp(-gust.age * 1.25) * wind
        }
        force = clamp(force, -1.25, 1.25)

        for (let step = 0; step < 3; step += 1) {
          const sub = dt / 3
          plant.velocity += ((force - plant.sway) * plant.stiffness - plant.velocity * 2.35) * sub
          plant.sway += plant.velocity * sub
          const headTarget = plant.sway - plant.velocity * 0.25
          plant.headVelocity += ((headTarget - plant.head) * 16 - plant.headVelocity * 3.1) * sub
          plant.head += plant.headVelocity * sub
        }
        if (Math.abs(plant.sway) + Math.abs(plant.velocity) > 0.001) moving = true
      })
    }

    draw()
    if (!reduce && (ambient || gusts.length > 0 || moving)) start()
  }

  const gust = (x: number, power: number) => {
    if (reduce || wind === 0) return
    gusts.push({ x, power: clamp(power, -1.7, 1.7), radius: Math.max(55, width * 0.115), age: 0, speed: Math.sign(power) * (40 + width * 0.045) })
    if (gusts.length > 14) gusts.shift()
    start()
  }

  const triggerGust = () => {
    gustDirection *= -1
    gust(width * (gustDirection > 0 ? 0.16 : 0.84), gustDirection * 1.6)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (reduce) return
    const rect = host.getBoundingClientRect()
    const x = ((event.clientX - rect.left) * width) / Math.max(1, rect.width)
    const y = ((event.clientY - rect.top) * height) / Math.max(1, rect.height)
    const now = performance.now()
    if (pointerAt > 0 && now - pointerAt < 180 && now - lastGustAt > 30) {
      const dt = Math.max(0.012, (now - pointerAt) / 1000)
      const vx = (x - pointerX) / dt
      const vy = (y - pointerY) / dt
      const speed = vx + (Math.abs(vx) < 35 ? vy * 0.25 : 0)
      if (Math.abs(speed) > 25) {
        gust(x, clamp(speed / 620, -1.5, 1.5))
        lastGustAt = now
      }
    }
    pointerX = x
    pointerY = y
    pointerAt = now
  }

  const onPointerDown = (event: PointerEvent) => {
    pointerAt = 0
    if (event.isPrimary && event.button === 0) onPointerMove(event)
    if (event.pointerType === 'touch') {
      try {
        host.setPointerCapture(event.pointerId)
      } catch {
        // Pointer capture can fail on older browsers; the gust still works.
      }
    }
  }

  const onPointerLeave = () => {
    pointerAt = 0
  }

  const onReduceChange = () => {
    reduce = reduceQuery.matches
    gusts = []
    plants.forEach((plant) => {
      plant.sway = 0
      plant.velocity = 0
      plant.head = 0
      plant.headVelocity = 0
    })
    needsDraw = true
    lastTs = 0
    if (reduce) draw()
    else start()
  }

  const onVisibility = () => {
    visible = !document.hidden
    lastTs = 0
    if (visible) start()
    else {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  const onResize = () => {
    resize()
  }

  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null
  resizeObserver?.observe(host)

  const intersectionObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          inView = entries[0]?.isIntersecting ?? true
          lastTs = 0
          if (inView) {
            needsDraw = true
            draw()
            start()
          } else {
            cancelAnimationFrame(raf)
            raf = 0
          }
        })
      : null
  intersectionObserver?.observe(host)

  host.addEventListener('pointermove', onPointerMove, { passive: true })
  host.addEventListener('pointerdown', onPointerDown, { passive: true })
  host.addEventListener('pointerleave', onPointerLeave, { passive: true })
  host.addEventListener('pointercancel', onPointerLeave, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  reduceQuery.addEventListener('change', onReduceChange)

  resize()
  if (reduce) draw()

  loader = new Image()
  loader.decoding = 'async'
  loader.onload = () => {
    if (destroyed) return
    image = loader
    needsDraw = true
    lastTs = 0
    draw()
    if (!reduce) start()
  }
  loader.onerror = () => {
    if (destroyed) return
    needsDraw = true
    lastTs = 0
    draw()
    if (!reduce) start()
  }
  loader.src = options.atlas

  return {
    gust: triggerGust,
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      raf = 0
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerdown', onPointerDown)
      host.removeEventListener('pointerleave', onPointerLeave)
      host.removeEventListener('pointercancel', onPointerLeave)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      reduceQuery.removeEventListener('change', onReduceChange)
      if (loader) {
        loader.onload = null
        loader.onerror = null
      }
      loader = null
      image = null
      plants = []
      gusts = []
    },
  }
}
