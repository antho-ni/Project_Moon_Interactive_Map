import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

type DistrictId = number

interface ThreeMapProps {
  onDistrictSelect: (id: DistrictId) => void
  selectedDistrictId: DistrictId | null
  highlightedIds: DistrictId[] | null
}

const CX = 390
const CY = 340
const W = 1200
const H = 675
const SCALE = 3

const SEEDS: Record<string, [number, number]> = {
  A: [405, 365], B: [380, 305], C: [467, 308], D: [464, 404], E: [353, 435],
  F: [299, 327], G: [356, 234], H: [497, 240], I: [561, 347], J: [513, 473],
  K: [378, 513], L: [271, 461], M: [214, 331], N: [241, 198], O: [354, 153],
  P: [458, 150], Q: [607, 210], R: [663, 402], S: [613, 543], T: [479, 577],
  U: [328, 590], V: [187, 485], W: [113, 326], X: [133, 184], Y: [288, 83],
  Z: [330, 100],
}

const OUTER: number[][] = [
  [335, 37], [415, 55], [520, 122], [600, 140], [670, 185], [700, 285], [735, 330],
  [735, 420], [720, 497], [715, 505], [680, 570], [600, 598], [540, 598], [480, 625],
  [410, 640], [360, 648], [300, 635], [250, 610], [225, 575], [195, 568], [130, 490],
  [110, 430], [60, 380], [45, 320], [60, 250], [65, 190], [100, 125], [160, 65],
  [250, 45],
]

const RINGS: Record<string, string[]> = {
  core: ['A'],
  inner: ['B', 'C', 'D', 'E'],
  middle: ['F', 'G', 'H', 'I', 'J', 'K', 'L'],
}

const RING_H: Record<string, number> = { core: 56, inner: 40, middle: 28, outer: 16 }

function letterToId(letter: string) {
  return letter.charCodeAt(0) - 64
}

function ringOf(letter: string) {
  for (const [r, letters] of Object.entries(RINGS)) {
    if (letters.includes(letter)) return r
  }
  return 'outer'
}

function clip(poly: number[][], a: number[], b: number[]) {
  const mx = (a[0] + b[0]) / 2
  const my = (a[1] + b[1]) / 2
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  function side(p: number[]) {
    return (p[0] - mx) * dx + (p[1] - my) * dy
  }
  const out: number[][] = []
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]
    const q = poly[(i + 1) % poly.length]
    const sp = side(p)
    const sq = side(q)
    if (sp <= 0) out.push(p)
    if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) {
      const t = sp / (sp - sq)
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
    }
  }
  return out
}

function cell(letter: string) {
  let poly = OUTER.slice()
  const seed = SEEDS[letter]
  for (const otherLetter of Object.keys(SEEDS)) {
    if (otherLetter === letter) continue
    poly = clip(poly, seed, SEEDS[otherLetter])
  }
  return poly
}

function centroid(p: number[][]) {
  let x = 0, y = 0
  p.forEach((v) => { x += v[0]; y += v[1] })
  return [x / p.length, y / p.length]
}

function seeded(sd: number) {
  return () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296 }
}

function pointInPoly(poly: number[][], x: number, y: number) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1]
    const xj = poly[j][0], yj = poly[j][1]
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c
  }
  return c
}

export function ThreeMap({
  onDistrictSelect,
  selectedDistrictId,
  highlightedIds = null,
}: ThreeMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const meshesRef = useRef<THREE.Mesh[]>([])
  const byKeyRef = useRef<Record<string, THREE.Mesh>>({})
  const selectedMeshRef = useRef<THREE.Mesh | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const flyRef = useRef<{
    t: number
    fromT: THREE.Vector3
    toT: THREE.Vector3
    fromP: THREE.Vector3
    toP: THREE.Vector3
  } | null>(null)
  const hoveredRef = useRef<string | null>(null)
  const bGroupRef = useRef<THREE.Group | null>(null)
  const bRefsRef = useRef<Record<string, THREE.InstancedMesh>>({})
  const bldTallestRef = useRef<Record<string, number>>({})
  const labelRefsRef = useRef<Record<string, THREE.Sprite>>({})
  const edgeRefsRef = useRef<Record<string, THREE.LineSegments>>({})

  // Keep the latest callbacks/props in refs so the scene is never torn down on update
  const onDistrictSelectRef = useRef(onDistrictSelect)
  const selectedDistrictIdRef = useRef(selectedDistrictId)
  const highlightedIdsRef = useRef(highlightedIds)
  onDistrictSelectRef.current = onDistrictSelect
  selectedDistrictIdRef.current = selectedDistrictId
  highlightedIdsRef.current = highlightedIds

  const applyHighlights = useCallback(() => {
    const sel = selectedDistrictIdRef.current
    const hil = highlightedIdsRef.current
    meshesRef.current.forEach((m) => {
      const id = m.userData.id as DistrictId
      const key = m.userData.key as string
      const isSelected = sel != null && id === sel
      const isHighlighted = hil != null && hil.includes(id)
      if (isSelected) {
        m.userData.base.emissiveIntensity = 1.6
        riseTo(m, 6)
        selectedMeshRef.current = m
      } else if (isHighlighted) {
        m.userData.base.emissiveIntensity = 1.1
        riseTo(m, 3)
      } else {
        m.userData.base.emissiveIntensity = 0.55
        riseTo(m, 0)
      }
      const bInst = bRefsRef.current[key]
      if (bInst) {
        gsap.to(bInst.position, { y: isSelected ? 6 : 0, duration: 0.6, ease: 'power3.inOut' })
      }
      const spr = labelRefsRef.current[key]
      if (spr) {
        gsap.to(spr.scale, { x: isSelected ? 58 : 0, y: isSelected ? 58 : 0, z: 1, duration: 0.6, ease: 'power3.inOut' })
      }
      const edge = edgeRefsRef.current[key]
      if (edge) {
        gsap.to(edge.material, {
          opacity: isSelected ? 1 : 0.4,
          color: isSelected ? 0xd4af37 : 0xff4a4a,
          duration: 0.6,
          ease: 'power3.inOut',
        })
      }
    })
  }, [])

  const riseTo = useCallback((m: THREE.Mesh, targetY: number) => {
    gsap.to(m.position, { y: targetY, duration: 0.6, ease: 'power3.inOut' })
  }, [])

  useEffect(() => {
    try {
      const container = containerRef.current!
      const renderer = new THREE.WebGLRenderer({ antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(container.clientWidth, container.clientHeight)
      container.appendChild(renderer.domElement)
      rendererRef.current = renderer

      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0x0a0a0a)
      scene.fog = new THREE.FogExp2(0x0a0a0a, 0.0009)
      sceneRef.current = scene

      const camera = new THREE.PerspectiveCamera(
        40,
        container.clientWidth / container.clientHeight,
        1,
        4000,
      )
      const home = new THREE.Vector3(-230, 520, 720)
      camera.position.copy(home)
      cameraRef.current = camera

      const controls = new OrbitControls(camera, renderer.domElement)
      controls.enableDamping = true
      controls.maxPolarAngle = Math.PI * 0.48
      controls.minDistance = 150
      controls.maxDistance = 1400
      controls.target.set(0, 0, 0)
      controlsRef.current = controls

      scene.add(new THREE.AmbientLight(0xff9a9a, 0.55))
      const sun = new THREE.DirectionalLight(0xffc0c0, 0.9)
      sun.position.set(-300, 600, 300)
      scene.add(sun)
      const rim = new THREE.PointLight(0xff2a2a, 1.2, 1200)
      rim.position.set(0, 300, 0)
      scene.add(rim)

      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(4000, 4000),
        new THREE.MeshBasicMaterial({ color: 0x0a0606 }),
      )
      ground.rotation.x = -Math.PI / 2
      ground.position.y = -3
      scene.add(ground)

      const grid = new THREE.GridHelper(2400, 60, 0x2a0f14, 0x1a0b0f)
      grid.position.y = -2
      scene.add(grid)

      const keys = Object.keys(SEEDS)
      const cells: Record<string, number[][]> = {}
      keys.forEach((k) => { cells[k] = cell(k) })

      // Procedural sharpened surface texture, drawn at 3x for sharp edges
      const cv = document.createElement('canvas')
      cv.width = W * SCALE
      cv.height = H * SCALE
      const tex = new THREE.CanvasTexture(cv)
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping
      tex.repeat.set(1 / W, 1 / H)
      tex.offset.set(CX / W, (H - CY) / H)
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy()

      const RING_LUM: Record<string, number> = { core: 0.42, inner: 0.32, middle: 0.24, outer: 0.18 }

      function rng(seed: number) {
        return function () {
          seed = (seed * 1664525 + 1013904223) % 4294967296
          return seed / 4294967296
        }
      }

      function paint() {
        const g = cv.getContext('2d')!
        g.setTransform(SCALE, 0, 0, SCALE, 0, 0)
        g.fillStyle = '#12060a'
        g.fillRect(0, 0, W, H)
        keys.forEach((k, i) => {
          const r = ringOf(k)
          const rnd = rng(1000 + i * 97)
          const c = cells[k]
          const sc = centroid(c)
          const lum: number = RING_LUM[r]
          g.save()
          g.beginPath()
          c.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])))
          g.closePath()
          g.clip()
          const gr = g.createRadialGradient(sc[0], sc[1], 0, sc[0], sc[1], 130)
          gr.addColorStop(0, `rgba(${Math.round(150 * lum * 2.2)},16,24,1)`)
          gr.addColorStop(1, `rgba(${Math.round(90 * lum * 2.2)},8,14,1)`)
          g.fillStyle = gr
          g.fillRect(0, 0, W, H)
          g.translate(sc[0], sc[1])
          g.rotate((rnd() - 0.5) * 1.2)
          const step = 9 + rnd() * 7
          for (let x = -200; x < 200; x += step) {
            for (let y = -200; y < 200; y += step) {
              if (rnd() < 0.16) continue
              const a = 0.10 + rnd() * 0.30 * lum * 2
              g.fillStyle = `rgba(255,${Math.round(40 + rnd() * 50)},${Math.round(40 + rnd() * 40)},${a.toFixed(3)})`
              g.fillRect(x + 1.2, y + 1.2, step * (0.55 + rnd() * 0.35), step * (0.55 + rnd() * 0.35))
            }
          }
          g.strokeStyle = `rgba(255,70,70,${0.10 + lum * 0.2})`
          g.lineWidth = 0.35
          g.beginPath()
          for (let s = -200; s <= 200; s += step) {
            g.moveTo(s, -200)
            g.lineTo(s, 200)
            g.moveTo(-200, s)
            g.lineTo(200, s)
          }
          g.stroke()
          g.strokeStyle = 'rgba(255,90,90,.35)'
          g.lineWidth = 0.8
          g.beginPath()
          for (let n = 0; n < 3; n++) {
            const o = (rnd() - 0.5) * 160
            g.moveTo(o, -200)
            g.lineTo(o + (rnd() - 0.5) * 60, 200)
          }
          g.stroke()
          g.restore()
          g.save()
          g.beginPath()
          c.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])))
          g.closePath()
          g.shadowColor = 'rgba(255,50,50,.9)'
          g.shadowBlur = 5
          g.strokeStyle = 'rgba(255,80,80,.9)'
          g.lineWidth = 1.1
          g.stroke()
          g.restore()
        })
        g.strokeStyle = 'rgba(255,60,60,.06)'
        g.lineWidth = 0.3
        g.beginPath()
        for (let gx = 0; gx <= W; gx += 20) {
          g.moveTo(gx, 0)
          g.lineTo(gx, H)
        }
        for (let gy = 0; gy <= H; gy += 20) {
          g.moveTo(0, gy)
          g.lineTo(W, gy)
        }
        g.stroke()
        g.textAlign = 'center'
        keys.forEach((k, i) => {
          const p = SEEDS[k]
          g.save()
          g.shadowColor = 'rgba(0,0,0,.9)'
          g.shadowBlur = 6
          g.fillStyle = '#d4af37'
          g.font = '34px "Bebas Neue", sans-serif'
          g.fillText(k, p[0], p[1] + 8)
          g.shadowBlur = 0
          g.fillStyle = '#e9a9a9'
          g.font = '500 5.5px "IBM Plex Mono", monospace'
          g.fillText(`DISTRICT ${i + 1}`, p[0], p[1] + 20)
          g.restore()
        })
        tex.needsUpdate = true
      }
      paint()

      const meshes: THREE.Mesh[] = []
      const byKey: Record<string, THREE.Mesh> = {}
      const sideMat = new THREE.MeshStandardMaterial({ color: 0x4a0f14, emissive: 0x2a0508, roughness: 0.8 })

      // --- Shared building resources ---
      const bGroup = new THREE.Group()
      scene.add(bGroup)
      bGroupRef.current = bGroup

      const unitBox = new THREE.BoxGeometry(1, 1, 1)
      const bMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.75,
        metalness: 0.1,
        emissive: 0x1a0306,
      })
      bMat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vSide;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wp4 = modelMatrix * instanceMatrix * vec4(position, 1.0); vWp = wp4.xyz; vSide = abs(normal.y) < 0.5 ? 1.0 : 0.0;')
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vSide;\nfloat h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ vec2 cell = vec2(floor((vWp.x + vWp.z) / 3.2), floor(vWp.y / 4.0));\nfloat wx = step(0.35, fract((vWp.x + vWp.z) / 3.2)) * step(fract((vWp.x + vWp.z) / 3.2), 0.8);\nfloat wy = step(0.3, fract(vWp.y / 4.0)) * step(fract(vWp.y / 4.0), 0.75);\nfloat lit = step(0.62, h21(cell + floor(vWp.xz * 0.37)));\ntotalEmissiveRadiance += vec3(1.0, 0.38, 0.3) * wx * wy * lit * vSide * 0.85; }`)
      }

      keys.forEach((k, idx) => {
        const c = centroid(cells[k])
        const shrink = 0.985
        const pts = cells[k].map((p) => new THREE.Vector2((c[0] + (p[0] - c[0]) * shrink) - CX, CY - (c[1] + (p[1] - c[1]) * shrink)))
        const r = ringOf(k)
        const h = RING_H[r] + ((idx * 37) % 7) * 1.5
        const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: h, bevelEnabled: false })
        const top = new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: 0xffffff,
          emissiveIntensity: 0.55,
          color: 0xffffff,
          roughness: 0.9,
        })
        const m = new THREE.Mesh(geo, [top, sideMat])
        m.rotation.x = -Math.PI / 2
        m.userData = { key: k, id: letterToId(k), h, ring: r, base: top }
        scene.add(m)
        meshes.push(m)
        byKey[k] = m

        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo, 30),
          new THREE.LineBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.75 }),
        )
        edges.rotation.x = -Math.PI / 2
        scene.add(edges)
        edgeRefsRef.current[k] = edges

        // --- Procedural buildings for this district ---
        const sc = centroid(cells[k])
        const ring = ringOf(k)
        const rnd = seeded(500 + idx * 131)
        const step = { core: 7, inner: 8, middle: 9, outer: 10 }[ring]!
        const bbase = { core: 34, inner: 26, middle: 19, outer: 12 }[ring]!
        const shrunk = cells[k].map((p) => [sc[0] + (p[0] - sc[0]) * 0.88, sc[1] + (p[1] - sc[1]) * 0.88])
        const ang = rnd() * Math.PI
        const ca = Math.cos(ang), sa = Math.sin(ang)
        const list: [number, number, number, number][] = []
        let btop = 0
        const districtH = m.userData.h

        for (let gx = -160; gx <= 160; gx += step) {
          for (let gy = -160; gy <= 160; gy += step) {
            const jx = gx + (rnd() - 0.5) * step * 0.25
            const jy = gy + (rnd() - 0.5) * step * 0.25
            const px = sc[0] + jx * ca - jy * sa
            const py = sc[1] + jx * sa + jy * ca
            if (!pointInPoly(shrunk, px, py)) continue
            if (rnd() < 0.12) continue
            const w = step * (0.5 + rnd() * 0.25)
            let hh = bbase * (0.35 + rnd() * 1.1)
            if (rnd() < 0.06) hh *= 2.1
            btop = Math.max(btop, hh)
            list.push([px, py, w, hh])
          }
        }
        // --- Procedural buildings for this district ---
        if (list.length > 0) {
          const im = new THREE.InstancedMesh(unitBox, bMat, list.length)
          const dummy = new THREE.Object3D()
          const tint = new THREE.Color()
          list.forEach((b, n) => {
            dummy.position.set(b[0] - CX, districtH + b[3] / 2, b[1] - CY)
            dummy.rotation.set(0, ang, 0)
            dummy.scale.set(b[2], b[3], b[2])
            dummy.updateMatrix()
            im.setMatrixAt(n, dummy.matrix)
            tint.setHSL(0.0 + rnd() * 0.03, 0.55, 0.13 + rnd() * 0.08 + (b[3] / 90) * 0.1)
            im.setColorAt(n, tint)
          })
          im.instanceMatrix.needsUpdate = true
          if (im.instanceColor) im.instanceColor.needsUpdate = true
          bGroup.add(im)
          bRefsRef.current[k] = im
          bldTallestRef.current[k] = btop
        }

        // Label sprite (always visible above district, independent of buildings toggle)
        const cv = document.createElement('canvas')
        cv.width = cv.height = 128
        const g2 = cv.getContext('2d')!
        g2.textAlign = 'center'
        g2.shadowColor = 'rgba(0,0,0,.95)'
        g2.shadowBlur = 10
        g2.fillStyle = '#d4af37'
        g2.font = '96px "Bebas Neue", Impact, sans-serif'
        g2.fillText(k, 64, 98)
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false, depthWrite: false }))
        sp.scale.setScalar(0)
        sp.renderOrder = 10
        sp.position.set(SEEDS[k][0] - CX, districtH + btop + 24, SEEDS[k][1] - CY)
        scene.add(sp)
        labelRefsRef.current[k] = sp
      })

      meshesRef.current = meshes
      byKeyRef.current = byKey
      applyHighlights()

      const ray = new THREE.Raycaster()
      const mouse = new THREE.Vector2()
      let down: [number, number] | null = null

      function pick(e: PointerEvent) {
        const r = renderer.domElement.getBoundingClientRect()
        mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
        ray.setFromCamera(mouse, camera)
        const hit = ray.intersectObjects(meshes)[0]
        return hit ? hit.object.userData.key : null
      }

      renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY] })
      renderer.domElement.addEventListener('pointerup', (e) => {
        if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) {
          const k = pick(e)
          if (k) {
            const seed = SEEDS[k]
            const target = new THREE.Vector3(seed[0] - CX, 0, seed[1] - CY)
            const cam = cameraRef.current!
            const ctrl = controlsRef.current!
            flyRef.current = {
              t: 0,
              fromT: ctrl.target.clone(),
              toT: target,
              fromP: cam.position.clone(),
              toP: target.clone().add(new THREE.Vector3(-120, 260, 300)),
            }
            ctrl.autoRotate = false

            if (selectedMeshRef.current) {
              const prevId = selectedMeshRef.current.userData.id as DistrictId
              const prevHighlighted =
                highlightedIdsRef.current != null && highlightedIdsRef.current.includes(prevId)
              selectedMeshRef.current.userData.base.emissiveIntensity = prevHighlighted ? 1.1 : 0.55
              riseTo(selectedMeshRef.current, 0)
            }
            const m = byKey[k]
            m.userData.base.emissiveIntensity = 1.6
            riseTo(m, 6)
            selectedMeshRef.current = m
            const spr = labelRefsRef.current[k]
            if (spr) {
              gsap.to(spr.scale, { x: 58, y: 58, z: 1, duration: 0.6, ease: 'power3.inOut' })
            }
            onDistrictSelectRef.current(letterToId(k))
          }
        }
        down = null
      })
      renderer.domElement.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return
      const k = pick(e)
      const selKey = selectedMeshRef.current?.userData.key

      // Reset previous hover
      if (hoveredRef.current && hoveredRef.current !== k && hoveredRef.current !== selKey) {
        const prev = byKey[hoveredRef.current]
        const prevId = prev.userData.id as DistrictId
        const prevHighlighted =
          highlightedIdsRef.current != null && highlightedIdsRef.current.includes(prevId)
        prev.userData.base.emissiveIntensity = prevHighlighted ? 1.1 : 0.55
        riseTo(prev, 0)
        const prevSpr = labelRefsRef.current[hoveredRef.current]
        if (prevSpr && hoveredRef.current !== selKey) {
          gsap.to(prevSpr.scale, { x: 0, y: 0, z: 1, duration: 0.6, ease: 'power3.inOut' })
        }
      }

      if (k && k !== selKey) {
        hoveredRef.current = k
        byKey[k].userData.base.emissiveIntensity = 1.0
        riseTo(byKey[k], 3)
        const curSpr = labelRefsRef.current[k]
        if (curSpr) {
          gsap.to(curSpr.scale, { x: 34, y: 34, z: 1, duration: 0.6, ease: 'power3.inOut' })
        }
      } else if (!k && hoveredRef.current && hoveredRef.current !== selKey) {
        const prevSpr = labelRefsRef.current[hoveredRef.current]
        if (prevSpr) {
          gsap.to(prevSpr.scale, { x: 0, y: 0, z: 1, duration: 0.6, ease: 'power3.inOut' })
        }
        hoveredRef.current = null
      }
      renderer.domElement.style.cursor = k ? 'pointer' : 'grab'
    })
    renderer.domElement.addEventListener('pointerleave', () => {
      const selKey = selectedMeshRef.current?.userData.key
      if (hoveredRef.current && hoveredRef.current !== selKey) {
        const prev = byKey[hoveredRef.current]
        const prevId = prev.userData.id as DistrictId
        const prevHighlighted =
          highlightedIdsRef.current != null && highlightedIdsRef.current.includes(prevId)
        prev.userData.base.emissiveIntensity = prevHighlighted ? 1.1 : 0.55
        riseTo(prev, 0)
        const prevSpr = labelRefsRef.current[hoveredRef.current]
        if (prevSpr) {
          gsap.to(prevSpr.scale, { x: 0, y: 0, z: 1, duration: 0.6, ease: 'power3.inOut' })
        }
        hoveredRef.current = null
      }
      renderer.domElement.style.cursor = 'grab'
    })

      function resize() {
        const w = container.clientWidth
        const h = container.clientHeight
        renderer.setSize(w, h)
        camera!.aspect = w / h
        camera!.updateProjectionMatrix()
      }
      window.addEventListener('resize', resize)
      resize()

      let frameId = 0
      function loop() {
        frameId = requestAnimationFrame(loop)

        const fly = flyRef.current
        if (fly) {
          fly.t = Math.min(1, fly.t + 0.012)
          const e = fly.t * fly.t * (3 - 2 * fly.t)
          const ctrl = controlsRef.current!
          const cam = cameraRef.current!
          ctrl.target.lerpVectors(fly.fromT, fly.toT, e)
          cam.position.lerpVectors(fly.fromP, fly.toP, e)
          if (fly.t >= 1) {
            flyRef.current = null
            ctrl.target.copy(fly.toT)
            cam.position.copy(fly.toP)
          }
        }

        controlsRef.current!.update()
        renderer.render(scene, cameraRef.current!)
      }
      loop()

      return () => {
        tex.dispose()
        unitBox.dispose()
        bMat.dispose()
        window.removeEventListener('resize', resize)
        cancelAnimationFrame(frameId)
        renderer.dispose()
        controls.dispose()
        container.removeChild(renderer.domElement)
        rendererRef.current = null
        controlsRef.current = null
        cameraRef.current = null
        sceneRef.current = null
        meshesRef.current = []
        byKeyRef.current = {}
        selectedMeshRef.current = null
        if (bGroupRef.current) {
          scene.remove(bGroupRef.current)
          bGroupRef.current = null
        }
        bRefsRef.current = {}
        labelRefsRef.current = {}
        bldTallestRef.current = {}
      }
    } catch (err) {
      console.error('ThreeMap initialization failed:', err)
    }
  }, [applyHighlights])

  useEffect(() => {
    applyHighlights()
  }, [selectedDistrictId, applyHighlights])

  return (
    <div ref={containerRef} className="w-full h-full bg-[#07090d] touch-none">
      <button
        onClick={() => {
          const nv = !(bGroupRef.current?.visible ?? true)
          if (bGroupRef.current) bGroupRef.current.visible = nv
        }}
        className="absolute bottom-5 left-5 z-40 px-2.5 py-1.5 text-xs font-mono border border-ash/30 bg-charcoal text-offwhite hover:border-gold hover:text-gold transition backdrop-blur"
      >
        BUILDINGS: {(bGroupRef.current?.visible ?? true) ? 'on' : 'off'}
      </button>
    </div>
  )
}
