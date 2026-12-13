import TonightSky from './TonightSky'
import { useEffect, useRef, useState, useCallback } from 'react'
import * as THREE from 'three'
import PostsPage from './PostsPage'
import GamesMenu from './GamesMenu'
import { loadBrightStarCatalog } from './starData'
import SkyView from './SkyView'
import SatelliteOrbitView from './SatelliteOrbitView'
import SearchBar from './SearchBar'
import { AuthButton, AuthModal } from './Auth'
import SpaceSound from './audio/SpaceSound'
import { useAuth } from './Auth'
import { Analytics } from '@vercel/analytics/react';
import { ImminentStrip } from './TonightSky';


const BODIES = [
  { name: 'Sun',     texture: '/2k_sun.jpg',           fallback: 0xffdd00, size: 16,  distance: 0,   speed: 0,       emissive: true,  glowColor: '#ffaa00', glowSize: 1.35, info: 'The Sun contains 99.86% of the Solar System mass. Core temperature reaches 15 million degrees.', stats: { Type: 'G-type Star', Diameter: '1,392,700 km', 'Surface Temp': '5,500 C', Age: '4.6 billion yrs' } },
  { name: 'Mercury', texture: '/2k_mercury.jpg',        fallback: 0x909090, size: 2,   distance: 28,  speed: 0.0014,                                           info: 'Mercury has no atmosphere. Temperatures swing from -180C at night to 430C by day.',              stats: { Type: 'Terrestrial',  Diameter: '4,879 km',     Distance: '57.9M km',    Moons: '0' } },
  { name: 'Venus',   texture: '/2k_venus_surface.jpg',  fallback: 0xddaa44, size: 3.5, distance: 40,  speed: 0.001,                glowColor: '#ffcc44', glowSize: 1.18, info: 'Venus is the hottest planet at 465C due to a runaway greenhouse effect.',                         stats: { Type: 'Terrestrial',  Diameter: '12,104 km',    Distance: '108.2M km',   Moons: '0' } },
  { name: 'Earth',   texture: '/2k_earth_daymap.jpg',   fallback: 0x2277ff, size: 4,   distance: 55,  speed: 0.0008,               glowColor: '#4488ff', glowSize: 1.15, info: 'Earth is the only world known to harbor life, with liquid oceans and a magnetic field.',          stats: { Type: 'Terrestrial',  Diameter: '12,742 km',    Distance: '149.6M km',   Moons: '1' } },
  { name: 'Mars',    texture: '/2k_mars.jpg',            fallback: 0xcc4400, size: 3,   distance: 72,  speed: 0.0006,               glowColor: '#ff6622', glowSize: 1.12, info: 'Mars hosts Olympus Mons, the Solar System tallest volcano at 22 km high.',                        stats: { Type: 'Terrestrial',  Diameter: '6,779 km',     Distance: '227.9M km',   Moons: '2' } },
  { name: 'Jupiter', texture: '/2k_jupiter.jpg',         fallback: 0xcc9966, size: 12,  distance: 105, speed: 0.00035,                                          info: 'Jupiter Great Red Spot is a storm larger than Earth, raging for over 350 years.',                 stats: { Type: 'Gas Giant',    Diameter: '139,820 km',   Distance: '778.5M km',   Moons: '95' } },
  { name: 'Saturn',  texture: '/2k_saturn.jpg',          fallback: 0xddcc88, size: 10,  distance: 140, speed: 0.00022, hasRing: true,                           info: 'Saturn rings span 282,000 km but are only about 10 metres thick.',                                  stats: { Type: 'Gas Giant',    Diameter: '116,460 km',   Distance: '1.43B km',    Moons: '146' } },
  { name: 'Uranus',  texture: '/2k_uranus_new.jpg',          fallback: 0x88dddd, size: 7,   distance: 172, speed: 0.00013,                                       glowColor: '#88ffee', glowSize: 1.05,  info: 'Uranus rotates on its side with a 98 degree axial tilt from an ancient collision.',              stats: { Type: 'Ice Giant',    Diameter: '50,724 km',    Distance: '2.87B km',    Moons: '28' } },
  { name: 'Neptune', texture: '/2k_neptune.jpg',         fallback: 0x3355ff, size: 6.5, distance: 200, speed: 0.00008,              glowColor: '#3366ff', glowSize: 1.1,  info: 'Neptune has the fastest winds in the Solar System at up to 2,100 km per hour.',                  stats: { Type: 'Ice Giant',    Diameter: '49,244 km',    Distance: '4.50B km',    Moons: '16' } },
]

const MOON_INFO = {
  name: 'Moon',
  info: "Earth Moon stabilizes our axial tilt and drives the tides. Humans last walked on it in 1972.",
  stats: { Type: 'Natural Satellite', Diameter: '3,474 km', Distance: '384,400 km', Temp: '-173 to 127 C' },
}

const GALILEAN = [
  { name: 'Io',       color: 0xffcc44, texture: '/io.jpg',       size: 0.9,  orbitR: 17, speed: 0.0006 },
  { name: 'Europa',   color: 0xbbddff, texture: '/europa.jpg',   size: 0.75, orbitR: 21, speed: 0.00044 },
  { name: 'Ganymede', color: 0xaa9988, texture: '/ganymede.jpg', size: 1.1,  orbitR: 26, speed: 0.0003 },
  { name: 'Callisto', color: 0x887766, texture: '/callisto.jpg', size: 1.0,  orbitR: 32, speed: 0.0002 },
];

const NAMED_STARS = [
  ['Sirius', 6.75, -16.72, -1.46, 'Canis Major'], ['Canopus', 6.40, -52.70, -0.74, 'Carina'],
  ['Alpha Centauri', 14.66, -60.83, -0.27, 'Centaurus'], ['Arcturus', 14.26, 19.18, -0.05, 'Bootes'],
  ['Vega', 18.62, 38.78, 0.03, 'Lyra'], ['Capella', 5.28, 45.99, 0.08, 'Auriga'],
  ['Rigel', 5.24, -8.20, 0.13, 'Orion'], ['Procyon', 7.65, 5.22, 0.34, 'Canis Minor'],
  ['Betelgeuse', 5.92, 7.41, 0.50, 'Orion'], ['Achernar', 1.63, -57.24, 0.46, 'Eridanus'],
  ['Hadar', 14.06, -60.37, 0.61, 'Centaurus'], ['Altair', 19.85, 8.87, 0.76, 'Aquila'],
  ['Acrux', 12.44, -63.10, 0.76, 'Crux'], ['Aldebaran', 4.60, 16.51, 0.85, 'Taurus'],
  ['Antares', 16.49, -26.43, 1.09, 'Scorpius'], ['Spica', 13.42, -11.16, 0.97, 'Virgo'],
  ['Pollux', 7.76, 28.03, 1.14, 'Gemini'], ['Fomalhaut', 22.96, -29.62, 1.16, 'Piscis Austrinus'],
  ['Deneb', 20.69, 45.28, 1.25, 'Cygnus'], ['Regulus', 10.14, 11.97, 1.36, 'Leo'],
  ['Castor', 7.58, 31.89, 1.58, 'Gemini'], ['Bellatrix', 5.42, 6.35, 1.64, 'Orion'],
  ['Elnath', 5.44, 28.61, 1.65, 'Taurus'], ['Alnilam', 5.60, -1.20, 1.69, 'Orion'],
  ['Alnitak', 5.68, -1.94, 1.74, 'Orion'], ['Alioth', 12.90, 55.96, 1.77, 'Ursa Major'],
  ['Dubhe', 11.06, 61.75, 1.79, 'Ursa Major'], ['Mirfak', 3.41, 49.86, 1.79, 'Perseus'],
  ['Wezen', 7.14, -26.39, 1.83, 'Canis Major'], ['Kaus Australis', 18.40, -34.38, 1.85, 'Sagittarius'],
  ['Alkaid', 13.79, 49.31, 1.86, 'Ursa Major'], ['Menkalinan', 5.99, 44.95, 1.90, 'Auriga'],
  ['Alhena', 6.63, 16.40, 1.93, 'Gemini'], ['Peacock', 20.43, -56.74, 1.94, 'Pavo'],
  ['Mirzam', 6.38, -17.96, 1.98, 'Canis Major'], ['Alphard', 9.46, -8.66, 1.98, 'Hydra'],
  ['Polaris', 2.53, 89.26, 1.98, 'Ursa Minor'], ['Hamal', 2.12, 23.46, 2.01, 'Aries'],
  ['Diphda', 0.73, -17.99, 2.04, 'Cetus'], ['Mizar', 13.40, 54.93, 2.23, 'Ursa Major'],
  ['Kochab', 14.85, 74.16, 2.07, 'Ursa Minor'], ['Saiph', 5.80, -9.67, 2.06, 'Orion'],
  ['Algol', 3.14, 40.96, 2.12, 'Perseus'], ['Denebola', 11.82, 14.57, 2.14, 'Leo'],
  ['Alnair', 22.14, -46.96, 1.74, 'Grus'], ['Sadr', 20.37, 40.26, 2.23, 'Cygnus'],
  ['Rasalhague', 17.58, 12.56, 2.08, 'Ophiuchus'], ['Eltanin', 17.94, 51.49, 2.24, 'Draco'],
  ['Scheat', 23.06, 28.08, 2.44, 'Pegasus'], ['Markab', 23.08, 15.21, 2.50, 'Pegasus'],
  ['Menkar', 3.04, 4.09, 2.54, 'Cetus'], ['Zubenelgenubi', 14.85, -16.04, 2.75, 'Libra'],
]

const DEEP_SPACE_RADIUS = 2450

function makeControls(camera, el) {
  const target = new THREE.Vector3(0, 0, 0)
  let sph = { theta: Math.PI / 5, phi: Math.PI / 3.2, r: 300 }
  const MIN_R = 1.5
  const MAX_R = 20000

  let down = false, dragged = false, lx = 0, ly = 0
  let ptDist = null
  let lastMid = null

  let velTheta = 0
  let velPhi = 0
  const MOMENTUM_DECAY = 0.93
  const MOMENTUM_MIN = 0.00008

  let anim = null

  function update() {
    const sinPhi = Math.sin(sph.phi)
    camera.position.set(
      target.x + sph.r * sinPhi * Math.sin(sph.theta),
      target.y + sph.r * Math.cos(sph.phi),
      target.z + sph.r * sinPhi * Math.cos(sph.theta)
    )
    camera.lookAt(target)
  }
  update()

  function rotate(dTheta, dPhi) {
    sph.theta += dTheta
    sph.phi = Math.max(0.05, Math.min(Math.PI - 0.05, sph.phi + dPhi))
  }

  function zoom(factor) {
    sph.r = Math.max(MIN_R, Math.min(MAX_R, sph.r * factor))
  }

  function pan(dxPixels, dyPixels) {
    const fovRad = (camera.fov * Math.PI) / 180
    const worldHeight = 2 * Math.tan(fovRad / 2) * sph.r
    const scale = worldHeight / el.clientHeight
    const forward = camera.getWorldDirection(new THREE.Vector3())
    const right = new THREE.Vector3().crossVectors(camera.up, forward).normalize()
    const up = new THREE.Vector3().crossVectors(forward, right).normalize()
    target.addScaledVector(right, -dxPixels * scale)
    target.addScaledVector(up, dyPixels * scale)
  }

  function onPD(e) {
    down = true
    dragged = false
    lx = e.clientX
    ly = e.clientY
    velTheta = 0
    velPhi = 0
    anim = null
  }

  function onPM(e) {
    if (!down) return
    const dx = e.clientX - lx
    const dy = e.clientY - ly
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragged = true

    const dTheta = -dx * 0.004
    const dPhi = dy * 0.004
    rotate(dTheta, dPhi)
    velTheta = dTheta
    velPhi = dPhi

    lx = e.clientX
    ly = e.clientY
    update()
  }

  function onPU() { down = false }

  function onW(e) {
    e.preventDefault()
    const factor = Math.exp(e.deltaY * 0.0012)
    zoom(factor)
    anim = null
    update()
  }

  function onTS(e) {
    if (e.touches.length === 1) {
      lx = e.touches[0].clientX
      ly = e.touches[0].clientY
      dragged = false
    }
    if (e.touches.length === 2) {
      ptDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      lastMid = {
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      }
    }
  }

  function onTM(e) {
    if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - lx
      const dy = e.touches[0].clientY - ly
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragged = true
      const dTheta = -dx * 0.004
      const dPhi = dy * 0.004
      rotate(dTheta, dPhi)
      velTheta = dTheta
      velPhi = dPhi
      lx = e.touches[0].clientX
      ly = e.touches[0].clientY
      update()
      lastMid = null
      return
    }

    if (e.touches.length === 2) {
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2

      if (ptDist !== null) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        )
        if (Math.abs(d - ptDist) > 2) zoom(ptDist / d)
        ptDist = d
      }

      if (lastMid !== null) {
        const dx = midX - lastMid.x
        const dy = midY - lastMid.y
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) pan(dx, dy)
      }
      lastMid = { x: midX, y: midY }
      dragged = true
      update()
    }
  }

  function onTE() {
    ptDist = null
    lastMid = null
  }

  el.addEventListener('pointerdown', onPD)
  window.addEventListener('pointermove', onPM)
  window.addEventListener('pointerup', onPU)
  el.addEventListener('wheel', onW, { passive: false })
  el.addEventListener('touchstart', onTS, { passive: true })
  el.addEventListener('touchmove', onTM, { passive: true })
  el.addEventListener('touchend', onTE)

  function animateTo(newTarget, arg2, arg3) {
    let options = {}
    if (typeof arg2 === 'number') {
      options.distance = arg2
      if (typeof arg3 === 'number') options.fov = arg3
    } else if (arg2 && typeof arg2 === 'object') {
      options = arg2
    }

    const toTarget = newTarget.clone()
    let toR = options.distance ?? sph.r
    let toTheta = sph.theta
    let toPhi = sph.phi
    const toFov = options.fov ?? camera.fov

    if (options.cameraAt) {
      const off = options.cameraAt.clone().sub(toTarget)
      toR = Math.max(0.5, off.length())
      toTheta = Math.atan2(off.x, off.z)
      toPhi = Math.acos(Math.max(-1, Math.min(1, off.y / toR)))
    }

    let dTheta = toTheta - sph.theta
    if (dTheta > Math.PI) dTheta -= 2 * Math.PI
    if (dTheta < -Math.PI) dTheta += 2 * Math.PI
    toTheta = sph.theta + dTheta

    anim = {
      fromTarget: target.clone(),
      fromR: sph.r,
      fromTheta: sph.theta,
      fromPhi: sph.phi,
      fromFov: camera.fov,
      toTarget,
      toR,
      toTheta,
      toPhi,
      toFov,
      t0: performance.now(),
      dur: options.duration ?? 1200,
    }
  }

  function reset() {
    animateTo(new THREE.Vector3(0, 0, 0), { distance: 300, fov: 55 })
  }

  function tick() {
    let needsUpdate = false

    if (anim) {
      const t = Math.min((performance.now() - anim.t0) / anim.dur, 1)
      const e = 1 - Math.pow(1 - t, 4)
      target.lerpVectors(anim.fromTarget, anim.toTarget, e)
      sph.r = anim.fromR + (anim.toR - anim.fromR) * e
      sph.theta = anim.fromTheta + (anim.toTheta - anim.fromTheta) * e
      sph.phi = anim.fromPhi + (anim.toPhi - anim.fromPhi) * e
      camera.fov = anim.fromFov + (anim.toFov - anim.fromFov) * e
      camera.updateProjectionMatrix()
      needsUpdate = true
      if (t >= 1) anim = null
    }

    if (!down && (Math.abs(velTheta) > MOMENTUM_MIN || Math.abs(velPhi) > MOMENTUM_MIN)) {
      rotate(velTheta, velPhi)
      velTheta *= MOMENTUM_DECAY
      velPhi *= MOMENTUM_DECAY
      needsUpdate = true
    }

    if (needsUpdate) update()
  }

  function dispose() {
    el.removeEventListener('pointerdown', onPD)
    window.removeEventListener('pointermove', onPM)
    window.removeEventListener('pointerup', onPU)
    el.removeEventListener('wheel', onW)
    el.removeEventListener('touchstart', onTS)
    el.removeEventListener('touchmove', onTM)
    el.removeEventListener('touchend', onTE)
  }

  return {
    isDragged: () => dragged,
    animateTo,
    reset,
    dispose,
    tick,
    getTarget: () => target.clone(),
  }

}

function loadFadedTexture(url, onReady) {
  const img = new Image()
  img.onload = () => {
    const c = document.createElement('canvas')
    c.width = img.width; c.height = img.height
    const ctx = c.getContext('2d')
    ctx.drawImage(img, 0, 0)
    ctx.globalCompositeOperation = 'destination-in'
    const cx = c.width / 2, cy = c.height / 2
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(cx, cy) * 0.95)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.65, 'rgba(255,255,255,0.9)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, c.width, c.height)
    onReady(new THREE.CanvasTexture(c))
  }
  img.src = url
}

function makeGlow(color, size) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, color + 'cc')
  g.addColorStop(0.4, color + '44')
  g.addColorStop(1, color + '00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const mat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const s = new THREE.Sprite(mat)
  s.scale.setScalar(size)
  return s
}

function makeSaturnRingTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 64
  const ctx = c.getContext('2d')

  const base = ctx.createLinearGradient(0, 0, c.width, 0)
  base.addColorStop(0.00, 'rgba(200,190,165,0.08)')
  base.addColorStop(0.08, 'rgba(210,195,165,0.30)')
  base.addColorStop(0.20, 'rgba(230,215,180,0.85)')
  base.addColorStop(0.40, 'rgba(235,220,185,0.95)')
  base.addColorStop(0.55, 'rgba(200,185,155,0.55)')
  base.addColorStop(0.62, 'rgba(220,205,170,0.80)')
  base.addColorStop(0.80, 'rgba(210,195,160,0.70)')
  base.addColorStop(0.92, 'rgba(180,170,145,0.35)')
  base.addColorStop(1.00, 'rgba(150,140,120,0.05)')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, c.width, c.height)

  const cassini = ctx.createLinearGradient(c.width * 0.52, 0, c.width * 0.58, 0)
  cassini.addColorStop(0, 'rgba(0,0,0,0)')
  cassini.addColorStop(0.4, 'rgba(20,15,10,0.35)')
  cassini.addColorStop(0.6, 'rgba(20,15,10,0.35)')
  cassini.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = cassini
  ctx.fillRect(c.width * 0.52, 0, c.width * 0.06, c.height)

  const img = ctx.getImageData(0, 0, c.width, c.height)
  const data = img.data
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 35
    data[i] = Math.max(0, Math.min(255, data[i] + n))
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n))
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n))
  }
  ctx.putImageData(img, 0, 0)

  return new THREE.CanvasTexture(c)
}

function makeStarTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.8)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

function makeGalaxyTexture(shape, colorHex) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 128, 128)
  const cx = 64, cy = 64

  if (shape === 'spiral') {
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < 90; i++) {
        const t = i / 90
        const angle = t * Math.PI * 3.4 + arm * Math.PI
        const r = t * 50
        const x = cx + Math.cos(angle) * r
        const y = cy + Math.sin(angle) * r * 0.4
        const rad = 3 + (1 - t) * 5
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
        g.addColorStop(0, colorHex + 'ff')
        g.addColorStop(1, colorHex + '00')
        ctx.fillStyle = g; ctx.fillRect(x - rad*2, y - rad*2, rad*4, rad*4)
      }
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 16)
    core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(1, colorHex + '00')
    ctx.fillStyle = core; ctx.fillRect(0, 0, 128, 128)

  } else if (shape === 'irregular') {
    for (let i = 0; i < 55; i++) {
      const angle = Math.random() * Math.PI * 2
      const r = Math.random() * 40
      const x = cx + Math.cos(angle) * r
      const y = cy + Math.sin(angle) * r * 0.75
      const rad = 4 + Math.random() * 7
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
      g.addColorStop(0, colorHex + 'ee')
      g.addColorStop(1, colorHex + '00')
      ctx.fillStyle = g; ctx.fillRect(x - rad*2, y - rad*2, rad*4, rad*4)
    }

  } else if (shape === 'elliptical') {
    ctx.save()
    ctx.translate(cx, cy); ctx.scale(1, 0.5); ctx.translate(-cx, -cy)
    for (let ring = 0; ring < 5; ring++) {
      const r = 46 - ring * 9
      const op = Math.max(20, 220 - ring * 40)
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      g.addColorStop(0, colorHex + op.toString(16).padStart(2, '0'))
      g.addColorStop(1, colorHex + '00')
      ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    }
    ctx.restore()

  } else if (shape === 'ring') {
    for (let i = 0; i < 90; i++) {
      const angle = (i / 90) * Math.PI * 2
      const r = 32 + (Math.random() - 0.5) * 6
      const x = cx + Math.cos(angle) * r
      const y = cy + Math.sin(angle) * r * 0.45
      const g = ctx.createRadialGradient(x, y, 0, x, y, 6)
      g.addColorStop(0, colorHex + 'ff')
      g.addColorStop(1, colorHex + '00')
      ctx.fillStyle = g; ctx.fillRect(x - 12, y - 12, 24, 24)
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 10)
    core.addColorStop(0, 'rgba(255,255,255,0.9)'); core.addColorStop(1, colorHex + '00')
    ctx.fillStyle = core; ctx.fillRect(0, 0, 128, 128)
  }
  return new THREE.CanvasTexture(c)
}

function raDecToXYZ(raHours, decDeg, radius) {
  const ra = (raHours / 24) * Math.PI * 2
  const dec = (decDeg * Math.PI) / 180
  return [
    radius * Math.cos(dec) * Math.cos(ra),
    radius * Math.sin(dec),
    radius * Math.cos(dec) * Math.sin(ra),
  ]
}

function buildScene(scene) {
  const nc = document.createElement('canvas')
  nc.width = nc.height = 512
  const nctx = nc.getContext('2d')
  nctx.fillStyle = '#02030f'
  nctx.fillRect(0, 0, 512, 512)
  ;[
    { x: 120, y: 100, r: 180, c: 'rgba(40,20,120,0.18)' },
    { x: 380, y: 300, r: 200, c: 'rgba(20,60,100,0.15)' },
    { x: 260, y: 400, r: 160, c: 'rgba(80,20,100,0.12)' },
    { x: 60,  y: 360, r: 140, c: 'rgba(10,40,120,0.1)'  },
    { x: 440, y: 80,  r: 120, c: 'rgba(60,10,80,0.1)'   },
  ].forEach(({ x, y, r, c }) => {
    const g = nctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)')
    nctx.fillStyle = g; nctx.fillRect(0, 0, 512, 512)
  })
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 32), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(nc), side: THREE.BackSide })))

  const starTex = makeStarTexture()

  const N = 22000
  const sp = new Float32Array(N * 3), sc = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    const r = 800 + Math.random() * 1600, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1)
    sp[i*3] = r*Math.sin(ph)*Math.cos(th); sp[i*3+1] = r*Math.sin(ph)*Math.sin(th); sp[i*3+2] = r*Math.cos(ph)
    sc[i*3] = 0.82 + Math.random()*0.18; sc[i*3+1] = 0.85 + (Math.random()-0.5)*0.1; sc[i*3+2] = 0.92 + Math.random()*0.08
  }
  const sg = new THREE.BufferGeometry()
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3))
  sg.setAttribute('color', new THREE.BufferAttribute(sc, 3))
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.4, map: starTex, vertexColors: true, sizeAttenuation: true, transparent: true, alphaTest: 0.01 })))

  const namedPos = new Float32Array(NAMED_STARS.length * 3)
  NAMED_STARS.forEach(([, ra, dec], i) => {
    const [x, y, z] = raDecToXYZ(ra, dec, 2300)
    namedPos[i*3] = x; namedPos[i*3+1] = y; namedPos[i*3+2] = z
  })
  const ng = new THREE.BufferGeometry()
  ng.setAttribute('position', new THREE.BufferAttribute(namedPos, 3))
  // FIXED: named stars are 4px, sizeAttenuation false so they stay visible up close
  scene.add(new THREE.Points(ng, new THREE.PointsMaterial({ color: 0xfff8e8, size: 4, map: starTex, sizeAttenuation: false, transparent: true, alphaTest: 0.01, opacity: 0.95 })))

  const ap = new Float32Array(4000 * 3)
  for (let i = 0; i < 4000; i++) {
    const a = Math.random() * Math.PI * 2, r = 225 + Math.random() * 35
    ap[i*3] = Math.cos(a)*r; ap[i*3+1] = (Math.random()-0.5)*3; ap[i*3+2] = Math.sin(a)*r
  }
  const ag = new THREE.BufferGeometry()
  ag.setAttribute('position', new THREE.BufferAttribute(ap, 3))
  // FIXED: use ag (asteroid belt geometry) with its own material, and close buildScene properly
  scene.add(new THREE.Points(ag, new THREE.PointsMaterial({ color: 0x998877, size: 0.9, map: starTex, transparent: true, alphaTest: 0.01, opacity: 0.85 })))
}

const SEARCH_ITEMS = [
  { name: 'Sun', category: 'Star' },
  ...BODIES.filter(b => b.name !== 'Sun').map(b => ({ name: b.name, category: 'Planet' })),
  { name: 'Moon', category: 'Moon' },
  ...GALILEAN.map(g => ({ name: g.name, category: 'Moon of Jupiter' })),
  ...NAMED_STARS.map(s => ({ name: s[0], category: 'Star' })),
]

export default function App() {
  const mountRef = useRef(null)
  const controlsRef = useRef(null)
  const [selected, setSelected] = useState(null)
  const [isZoomed, setIsZoomed] = useState(false)
  const [page, setPage] = useState(null)
  const flyToRef = useRef(null)
  const [showFavs, setShowFavs] = useState(false)
  const [orbitTarget, setOrbitTarget] = useState(null)
  const [ready, setReady] = useState(false)
   const { user, openSignIn, saveFavorite, removeFavorite, loadFavorites } = useAuth()
const [favorites, setFavorites] = useState([])

useEffect(() => {
  if (!user) { setFavorites([]); return }
  loadFavorites().then(setFavorites)
}, [user])

useEffect(() => {
  document.body.style.overflow = ''
  let startY = 0
  let pulling = false

  function onTouchStart(e) {
    if (e.target.tagName === 'CANVAS') return
    let el = e.target
    while (el && el !== document.body) {
      const s = getComputedStyle(el)
      if (s.overflowY === 'auto' || s.overflowY === 'scroll') {
        if (el.scrollTop > 0) return
        break
      }
      el = el.parentElement
    }
    if (!el && window.scrollY > 0) return
    startY = e.touches[0].clientY
    pulling = true
  }

  function onTouchMove(e) {
    if (!pulling) return
    if (e.touches[0].clientY - startY > 120) {
      pulling = false
      window.location.reload()
    }
  }

  function onTouchEnd() { pulling = false }

  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchmove', onTouchMove, { passive: true })
  window.addEventListener('touchend', onTouchEnd, { passive: true })
  return () => {
    document.body.style.overflow = ''
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
  }
}, [])


 const toggleFav = async (name) => {
  if (!user) { openSignIn(); return }
  if (favorites.includes(name)) {
    setFavorites(f => f.filter(x => x !== name))
    await removeFavorite(name)
  } else {
    setFavorites(f => [...f, name])
    await saveFavorite(name)
    unlockAchievement('first_favorite')
  }
}

useEffect(() => {
  if (!user) return
  const legacy = (() => {
    try { return JSON.parse(localStorage.getItem('astroFavs') || '[]') } catch { return [] }
  })()
  if (legacy.length === 0) return
  Promise.all(legacy.map(name => saveFavorite(name))).then(() => {
    localStorage.removeItem('astroFavs')
  })
}, [user])

  function closePanel() {
    setSelected(null)
    if (isZoomed && controlsRef.current) { controlsRef.current.reset(); setIsZoomed(false) }
  }

  useEffect(() => {
    const mount = mountRef.current
    const scene = new THREE.Scene()
    buildScene(scene)
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 6000)
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.domElement.style.touchAction = 'none'
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.85
    mount.appendChild(renderer.domElement)

    const controls = makeControls(camera, renderer.domElement)
    controlsRef.current = controls

    scene.add(new THREE.AmbientLight(0xffffff, 1.0))
    const sunLight = new THREE.PointLight(0xfff5e0, 3, 0)
    scene.add(sunLight)

    const loader = new THREE.TextureLoader()
    function loadTex(path, cb) { loader.load(path, cb, undefined, () => cb(null)) }

    const meshes = []
    const angles = BODIES.map((_, i) => (i / BODIES.length) * Math.PI * 2)
    const clickTargets = []

    BODIES.forEach((b, i) => {
      const mat = b.emissive
        ? new THREE.MeshStandardMaterial({ emissive: new THREE.Color(0xffdd00), emissiveIntensity: 1.1, color: 0x111111 })
        : new THREE.MeshStandardMaterial({ color: b.fallback, roughness: 0.82, metalness: 0.04 })
      loadTex(b.texture, (tex) => {
        if (!tex) return
        if (b.emissive) { mat.emissiveMap = tex; mat.emissiveIntensity = 0.95 }
        else { mat.map = tex; mat.color.setHex(0xffffff) }
        mat.needsUpdate = true
      })
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(b.size, 64, 64), mat)
      mesh.userData = { bodyIndex: i }
      scene.add(mesh)
      meshes.push(mesh)
      clickTargets.push(mesh)
      if (b.glowColor) mesh.add(makeGlow(b.glowColor, b.size * 2 * (b.glowSize || 1.15)))
      if (b.hasRing) {
        const rg = new THREE.RingGeometry(b.size * 1.2, b.size * 2.35, 256)
        const rm = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
          depthWrite: false,
        })
        loadTex('/saturn_ring.png', (tex) => {
          if (tex) { rm.map = tex; rm.needsUpdate = true }
        })
        const ring = new THREE.Mesh(rg, rm)
        ring.rotation.x = Math.PI / 2.15
        mesh.add(ring)
      }
      if (b.distance > 0) {
        const pts = []
        for (let a = 0; a <= Math.PI * 2; a += 0.015) pts.push(new THREE.Vector3(Math.cos(a) * b.distance, 0, Math.sin(a) * b.distance))
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x223355, transparent: true, opacity: 0.35 })))
      }
    })

    const moonMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.92 })
    loadTex('/2k_moon.jpg', (tex) => { if (tex) { moonMat.map = tex; moonMat.color.setHex(0xffffff); moonMat.needsUpdate = true } })
    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 32), moonMat)
    moonMesh.userData = { isMoon: true }
    scene.add(moonMesh)
    clickTargets.push(moonMesh)
    let moonAngle = 0

    const galMeshes = GALILEAN.map((g, gi) => {
      const mat = new THREE.MeshStandardMaterial({ color: g.color, roughness: 0.9 })
      loadTex(g.texture, (tex) => {
        if (!tex) return
        mat.map = tex
        mat.color.setHex(0xffffff)
        mat.needsUpdate = true
      })
      const m = new THREE.Mesh(new THREE.SphereGeometry(g.size, 24, 24), mat)
      m.userData = { galIndex: gi }
      scene.add(m)
      clickTargets.push(m)
      return m
    })
    const galAngles = GALILEAN.map((_, i) => (i / GALILEAN.length) * Math.PI * 2)

    const namedStarPositions = NAMED_STARS.map(([, ra, dec]) => {
      const [x, y, z] = raDecToXYZ(ra, dec, 2300)
      return new THREE.Vector3(x, y, z)
    })

    let bscStars = []
    loadBrightStarCatalog().then(stars => {
      const bscTex = makeStarTexture()
      bscStars = stars
        .filter(s => {
          return !NAMED_STARS.some(([, nra, ndec]) => {
            let dra = Math.abs(s.ra - nra)
            if (dra > 12) dra = 24 - dra
            dra *= 15
            const ddec = Math.abs(s.dec - ndec)
            return Math.sqrt(dra * dra + ddec * ddec) < 0.2
          })
        })
        .map(s => {
          const [x, y, z] = raDecToXYZ(s.ra, s.dec, 2300)
          return { ...s, position: new THREE.Vector3(x, y, z) }
        })
      const positions = new Float32Array(bscStars.length * 3)
      const colors = new Float32Array(bscStars.length * 3)
      bscStars.forEach((s, i) => {
        positions[i*3] = s.position.x; positions[i*3+1] = s.position.y; positions[i*3+2] = s.position.z
        const b = Math.max(0.35, 1 - Math.max(0, s.mag - 2.5) / 8)
        colors[i*3] = b; colors[i*3+1] = b * 0.98; colors[i*3+2] = b * 0.92
      })
      const bg = new THREE.BufferGeometry()
      bg.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      bg.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      // FIXED: use bg (catalog geometry) with its own material, not ng
      scene.add(new THREE.Points(bg, new THREE.PointsMaterial({
        size: 1.5, map: bscTex, vertexColors: true, sizeAttenuation: true, transparent: true, alphaTest: 0.01, opacity: 0.95,
      })))
    }).catch(err => console.error('Bright Star Catalog failed to load:', err))

    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()
    let clickStart = { x: 0, y: 0 }

    function onPD(e) { clickStart = { x: e.clientX, y: e.clientY } }
    function onPU(e) {
      if (controls.isDragged()) return
      if (Math.abs(e.clientX - clickStart.x) > 6 || Math.abs(e.clientY - clickStart.y) > 6) return
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
      raycaster.setFromCamera(mouse, camera)
      const hits = raycaster.intersectObjects(clickTargets, false)
      if (hits.length) {
        const hit = hits[0].object
        if (hit.userData.isMoon) {
          setSelected(MOON_INFO); controls.animateTo(moonMesh.position.clone(), 14); setIsZoomed(true)
        } else if (hit.userData.galIndex !== undefined) {
          const g = GALILEAN[hit.userData.galIndex]
          setSelected({ name: g.name, info: g.name + ' is one of Jupiter four Galilean moons discovered by Galileo in 1610.', stats: { Type: 'Moon of Jupiter' } })
          controls.animateTo(hit.position.clone(), g.size * 8); setIsZoomed(true)
        } else if (hit.userData.bodyIndex !== undefined) {
          const b = BODIES[hit.userData.bodyIndex]
          setSelected(b); controls.animateTo(meshes[hit.userData.bodyIndex].position.clone(), b.size * 6 + 18); setIsZoomed(true)
        }
        return
      }

      let bestDist = 25, bestKind = null, bestIdx = -1
      namedStarPositions.forEach((pos, si) => {
        const p = pos.clone().project(camera)
        if (p.z > 1) return
        const sx = (p.x * 0.5 + 0.5) * window.innerWidth
        const sy = (-p.y * 0.5 + 0.5) * window.innerHeight
        const d = Math.hypot(sx - e.clientX, sy - e.clientY)
        if (d < bestDist) { bestDist = d; bestKind = 'named'; bestIdx = si }
      })
      if (!bestKind) {
        bestDist = 20
        bscStars.forEach((s, si) => {
          const p = s.position.clone().project(camera)
          if (p.z > 1) return
          const sx = (p.x * 0.5 + 0.5) * window.innerWidth
          const sy = (-p.y * 0.5 + 0.5) * window.innerHeight
          const d = Math.hypot(sx - e.clientX, sy - e.clientY)
          if (d < bestDist) { bestDist = d; bestKind = 'bsc'; bestIdx = si }
        })
      }

            if (bestKind === 'named') {
        const [name, , , mag, con] = NAMED_STARS[bestIdx]
        setSelected({ name, info: name + ' is a real star, shown at its true position in the sky as seen from Earth.', stats: { Type: 'Star', 'Apparent Mag': mag, Constellation: con } })
        controls.animateTo(namedStarPositions[bestIdx].clone(), { distance: 45, fov: 20, duration: 1400 })
        setIsZoomed(true)
        return
      }

      if (bestKind === 'bsc') {
        const s = bscStars[bestIdx]
        const match = NAMED_STARS.find(([, nra, ndec]) => {
          let dra = Math.abs(s.ra - nra)
          if (dra > 12) dra = 24 - dra
          dra *= 15
          const ddec = Math.abs(s.dec - ndec)
          return Math.sqrt(dra * dra + ddec * ddec) < 0.2
        })

        if (match) {
          const [name, , , mag, con] = match
          setSelected({ name, info: `${name} is a real star, shown at its true position in the sky as seen from Earth.`, stats: { Type: 'Star', 'Apparent Mag': mag, Constellation: con } })
          controls.animateTo(s.position.clone(), { distance: 45, fov: 20, duration: 1400 })
          setIsZoomed(true)
          return
        }

        const cls = (s.spectral || '').trim().charAt(0).toUpperCase()
        const desc = {
          O: 'a blue, extremely hot and massive star',
          B: 'a blue-white star, hot and short-lived',
          A: 'a white star, hotter and brighter than the Sun',
          F: 'a yellow-white star, slightly hotter than the Sun',
          G: 'a yellow star, the same class as our Sun',
          K: 'an orange star, cooler than the Sun',
          M: 'a red star, the coolest and most common type',
        }[cls] || 'a star with an unusual or uncatalogued spectral type'
        setSelected({ name: 'HR ' + s.hr, info: `HR ${s.hr} is ${desc}, shown at its true position in the sky as seen from Earth.`, stats: { Type: 'Star', 'Apparent Mag': s.mag.toFixed(2), Spectral: s.spectral || 'Unknown' } })
        controls.animateTo(s.position.clone(), { distance: 45, fov: 20, duration: 1400 })
        setIsZoomed(true)
        return
      }

      setSelected(null); controls.reset(); setIsZoomed(false)
    }

    renderer.domElement.addEventListener('pointerdown', onPD)
    renderer.domElement.addEventListener('pointerup', onPU)


        let animId
    function animate() {
      animId = requestAnimationFrame(animate)
      controls.tick()
      BODIES.forEach((b, i) => {
        if (b.distance > 0) { angles[i] += b.speed; meshes[i].position.x = Math.cos(angles[i]) * b.distance; meshes[i].position.z = Math.sin(angles[i]) * b.distance }
        meshes[i].rotation.y += b.emissive ? 0.0008 : 0.003
      })
      moonAngle += 0.0005
      moonMesh.position.set(meshes[3].position.x + Math.cos(moonAngle) * 8, meshes[3].position.y, meshes[3].position.z + Math.sin(moonAngle) * 8)
      moonMesh.rotation.y += 0.002
      GALILEAN.forEach((g, i) => {
        galAngles[i] += g.speed
        galMeshes[i].position.set(meshes[5].position.x + Math.cos(galAngles[i]) * g.orbitR, meshes[5].position.y, meshes[5].position.z + Math.sin(galAngles[i]) * g.orbitR)
      })
      renderer.render(scene, camera)
    }
    animate()
    setTimeout(() => setReady(true), 400)

    function onResize() { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight) }
    window.addEventListener('resize', onResize)

        flyToRef.current = (name) => {
      const bi = BODIES.findIndex(b => b.name === name)
      if (bi >= 0) {
        const b = BODIES[bi]
        setSelected(b)
        controls.animateTo(meshes[bi].position.clone(), b.size * 6 + 18)
        setIsZoomed(true)
        return
      }
      if (name === 'Moon') {
        setSelected(MOON_INFO)
        controls.animateTo(moonMesh.position.clone(), 14)
        setIsZoomed(true)
        return
      }
      const gi = GALILEAN.findIndex(g => g.name === name)
      if (gi >= 0) {
        const g = GALILEAN[gi]
        setSelected({ name: g.name, info: g.name + ' is one of Jupiter four Galilean moons discovered by Galileo in 1610.', stats: { Type: 'Moon of Jupiter' } })
        controls.animateTo(galMeshes[gi].position.clone(), g.size * 8)
        setIsZoomed(true)
        return
      }
            const si = NAMED_STARS.findIndex(s => s[0] === name)
      if (si >= 0) {
        const [n, , , mag, con] = NAMED_STARS[si]
        setSelected({ name: n, info: n + ' is a real star, shown at its true position in the sky as seen from Earth.', stats: { Type: 'Star', 'Apparent Mag': mag, Constellation: con } })
        controls.animateTo(namedStarPositions[si].clone(), { distance: 45, fov: 20, duration: 1400 })
        setIsZoomed(true)
        return
      }
    }

    function onResize() { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight) }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      controls.dispose()
      renderer.domElement.removeEventListener('pointerdown', onPD)
      renderer.domElement.removeEventListener('pointerup', onPU)
      window.removeEventListener('resize', onResize)
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [])

  const isFav = selected ? favorites.includes(selected.name) : false

      return (
    <div style={{ width:'100vw', height:'100vh', overflow:'hidden', position:'relative', background:'#02030f' }}>
      <div style={{ position: 'absolute', top: 12, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 60, pointerEvents: 'none' }}>
        <div style={{ pointerEvents: 'auto' }}>
          <ImminentStrip onOpenAstroReport={() => {
            window.__scrollToCountdown = true
            setPage('astroreport')
          }} />
        </div>
      </div>
      <div ref={mountRef} style={{ width:'100%', height:'100%', position:'absolute', inset:0 }} />

  
      
      {!page && (
      <header style={{ position:'absolute', top:0, left:0, right:0, zIndex:20, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', rowGap:'8px', padding:'12px clamp(10px,4vw,28px)', background:'linear-gradient(to bottom, rgba(2,3,15,0.96) 55%, transparent)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <span style={{ fontSize:'1.15rem' }}>☄️</span>
         <span
  onClick={() => window.location.href = '/'}
  style={{ color:'#fff', fontSize:'1.15rem', fontWeight:300, letterSpacing:'0.20em', fontFamily:'Georgia, serif', cursor:'pointer', userSelect:'none' }}
>ASTROTRIP</span>
        </div>
        <SearchBar items={SEARCH_ITEMS} onSelect={(it) => flyToRef.current?.(it.name)} />
          <nav className="main-nav" style={{ display:'flex', gap:'4px', alignItems:'center', flexWrap:'wrap' }}>
          <button style={nb()} onClick={() => { setPage(null); closePanel() }}>AstroExplore</button>
          <button style={nb(page === 'AstroLibrary')}  onClick={() => { setPage('AstroLibrary');  setSelected(null) }}>AstroLibrary</button>
          <button style={nb(page === 'AstroGames')} onClick={() => { setPage('AstroGames'); setSelected(null) }}>AstroGames</button>
          <button style={nb(page === 'AstroReport')} onClick={() => { setPage('AstroReport'); setSelected(null) }}>AstroReport</button>
          <button style={nb(page === 'AstroGaze')} onClick={() => { setPage('AstroGaze'); setSelected(null) }}>AstroGaze</button>

          <button style={{ ...nb(showFavs), fontSize:'1rem', padding:'clamp(5px,1.5vw,7px) clamp(8px,2.5vw,12px)', display:'flex', alignItems:'center', gap:'5px' }} onClick={() => window.location.href = '/'}>
            ★{favorites.length > 0 && <span style={{ background:'#5577ff', color:'#fff', borderRadius:'10px', fontSize:'0.68rem', padding:'1px 5px', fontWeight:600 }}>{favorites.length}</span>}
          </button>
          <AuthButton />
        </nav>
      </header>
      )}

      {page === 'AstroLibrary' && (
        <div style={{ position:'absolute', inset:0, zIndex:15, background:'rgba(2,3,15,0.82)', backdropFilter:'blur(2px)' }}>
          <div style={{ width:'100%', height:'100%' }} className="page-scrollable">
            <PostsPage type="article" onBack={() => setPage(null)} />
          </div>
        </div>
      )}

      {page === 'AstroGames' && (
        <div style={{ position:'absolute', inset:0, zIndex:15, background:'rgba(2,3,15,0.82)', backdropFilter:'blur(2px)' }}>
          <div style={{ width:'100%', height:'100%' }} className="page-scrollable">
            <GamesMenu onBack={() => setPage(null)} />
          </div>
        </div>
      )}

      {page === 'AstroReport' && (
        <div style={{ position:'absolute', inset:0, zIndex:15, background:'rgba(2,3,15,0.82)', backdropFilter:'blur(2px)' }}>
          <div style={{ width:'100%', height:'100%' }} className="page-scrollable">
            <TonightSky onBack={() => setPage(null)} />
          </div>
        </div>
      )}

     {page === 'AstroGaze' && (
  orbitTarget
    ? <SatelliteOrbitView
        target={orbitTarget}
        onBack={() => setOrbitTarget(null)}
      />
    : <SkyView
        onBack={() => setPage(null)}
        onOpenOrbitView={(data) => setOrbitTarget(data)}

      />
)}


 {!selected && !page && (
  <>
    <style>{`
      @keyframes pillSweep {
        0%   { transform: translateX(-100%); opacity: 0; }
        50%  { transform: translateX(100%);  opacity: 1; }
        100% { transform: translateX(-100%); opacity: 0; }
      }
      @keyframes pillPulse {
        0%, 100% { opacity: 0.4; }
        50%      { opacity: 1;   }
      }
    `}</style>

    <div style={{
      position: 'absolute',
      bottom: '22px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 25,
      whiteSpace: 'nowrap',
    }}>

      {/* outer glow — pulses, not clipped by the pill */}
      <div style={{
        position: 'absolute',
        inset: -6,
        borderRadius: '999px',
        background: 'radial-gradient(ellipse at center, rgba(100, 140, 255, 0.4) 0%, rgba(100, 140, 255, 0) 70%)',
        filter: 'blur(10px)',
        animation: 'pillPulse 4s ease-in-out infinite',
        pointerEvents: 'none',
      }} />

      {/* the pill */}
      <div style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '10px 22px',
        borderRadius: '999px',
        background: 'rgba(4, 6, 26, 0.7)',
        border: '1px solid rgba(100, 140, 255, 0.28)',
        backdropFilter: 'blur(10px)',
        fontFamily: 'Georgia, serif',
        fontSize: '0.9rem',
        fontStyle: 'italic',
        letterSpacing: '0.04em',
        color: 'rgba(200, 220, 255, 0.7)',
        textShadow: '0 0 10px rgba(140, 180, 255, 0.35)',
      }}>

        {/* sweep layer — the moving glow */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, transparent 0%, transparent 30%, rgba(160, 200, 255, 0.5) 50%, transparent 70%, transparent 100%)',
          mixBlendMode: 'screen',
          animation: 'pillSweep 10s ease-in-out infinite',
          pointerEvents: 'none',
        }} />

        {/* text — sits above the sweep */}
        <span style={{ position: 'relative', zIndex: 1 }}>
          This is your first trip to space. Buckle up and explore.
        </span>

      </div>
    </div>
  </>
)}

      {selected && !page && (
        <div style={{ position:'absolute', bottom:'clamp(12px,4vw,28px)', left:'clamp(12px,4vw,24px)', background:'rgba(4,6,26,0.93)', border:'1px solid rgba(100,140,255,0.22)', borderRadius:'16px', padding:'clamp(16px,4vw,26px)', maxWidth:'320px', width:'calc(100vw - clamp(24px,8vw,48px))', backdropFilter:'blur(20px)', zIndex:10, boxShadow:'0 8px 48px rgba(0,0,70,0.6)', animation:'slideUp 0.35s cubic-bezier(0.16,1,0.3,1)' }}>
          <button onClick={closePanel} style={{ position:'absolute', top:'12px', right:'12px', background:'transparent', border:'none', color:'rgba(160,185,255,0.45)', fontSize:'1rem', cursor:'pointer', padding:'4px 8px' }}>✕</button>
          <div style={{ color:'#fff', fontSize:'1.55rem', fontFamily:'Georgia, serif', fontWeight:400, marginBottom:'10px' }}>{selected.name}</div>
          <p style={{ color:'rgba(185,205,255,0.8)', fontSize:'0.86rem', lineHeight:1.68, marginBottom:'18px' }}>{selected.info}</p>
          {selected.stats && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'18px' }}>
              {Object.entries(selected.stats).map(([k, v]) => (
                <div key={k} style={{ background:'rgba(80,110,200,0.09)', borderRadius:'8px', padding:'10px 12px', border:'1px solid rgba(100,140,255,0.11)' }}>
                  <div style={{ color:'rgba(140,170,255,0.55)', fontSize:'0.68rem', letterSpacing:'0.1em', marginBottom:'4px' }}>{k}</div>
                  <div style={{ color:'#ddeaff', fontSize:'0.84rem', fontWeight:500 }}>{v}</div>
                </div>
              ))}
            </div>
          )}
          <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
            <button style={{ ...ab(isFav) }} onClick={() => toggleFav(selected.name)}>{isFav ? '★ Saved' : '☆ Save'}</button>
            <button style={{ ...ab(false) }} onClick={closePanel}>← Back</button>
          </div>
        </div>
      )}

          {showFavs && (
        <div style={{ position:'absolute', top:'68px', right:'24px', background:'rgba(4,6,26,0.94)', border:'1px solid rgba(100,140,255,0.2)', borderRadius:'14px', padding:'18px', minWidth:'190px', backdropFilter:'blur(20px)', zIndex:20, boxShadow:'0 8px 32px rgba(0,0,60,0.5)' }}>
          <div style={{ color:'#99bbff', fontSize:'0.82rem', letterSpacing:'0.12em', marginBottom:'12px', fontWeight:500 }}>★ Favorites</div>
          {favorites.length === 0
            ? <div style={{ color:'rgba(140,170,255,0.35)', fontSize:'0.8rem' }}>Nothing saved yet.</div>
            : favorites.map(f => (
              <div key={f} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 0', borderBottom:'1px solid rgba(100,140,255,0.08)' }}>
                <span style={{ color:'rgba(195,215,255,0.8)', fontSize:'0.83rem' }}>{f}</span>
                <button onClick={() => toggleFav(f)} style={{ background:'transparent', border:'none', color:'rgba(140,170,255,0.35)', cursor:'pointer', fontSize:'0.78rem', padding:'2px 6px' }}>✕</button>
              </div>
            ))}
        </div>
      )}

      <AuthModal />
      <SpaceSound />


    </div>
  )
}

function nb(active) {
  return { background: active ? 'rgba(100,140,255,0.15)' : 'transparent', border: active ? '1px solid rgba(100,140,255,0.3)' : '1px solid transparent', color: active ? '#c8d8ff' : 'rgba(180,205,255,0.55)', padding:'clamp(5px,1.5vw,7px) clamp(8px,2.5vw,14px)', borderRadius:'8px', fontSize:'clamp(0.68rem,2.2vw,0.8rem)', letterSpacing:'0.06em', cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap' }
}
function ab(active) {
  return { background: active ? 'rgba(100,150,255,0.18)' : 'transparent', border: active ? '1px solid rgba(100,150,255,0.55)' : '1px solid rgba(100,150,255,0.3)', color: active ? '#ccdaff' : '#99bbff', padding:'8px 16px', borderRadius:'8px', cursor:'pointer', fontSize:'0.8rem', letterSpacing:'0.04em', fontFamily:'inherit' }
}