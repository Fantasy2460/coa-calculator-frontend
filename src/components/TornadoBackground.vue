<template>
  <div ref="threeContainer" class="tech-background"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'

const threeContainer = ref(null)
let scene, camera, renderer, animationId
let particles, lines
let time = 0

const particleCount = 280
const connectionDistance = 1.4
const maxConnections = 3

const initThree = () => {
  const container = threeContainer.value
  if (!container) return

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x020408)
  scene.fog = new THREE.FogExp2(0x020408, 0.035)

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 0, 8)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  // Ambient + directional light
  const ambientLight = new THREE.AmbientLight(0x001133, 0.6)
  scene.add(ambientLight)

  const pointLight = new THREE.PointLight(0x00f0ff, 1.2, 20)
  pointLight.position.set(0, 2, 4)
  scene.add(pointLight)

  const pointLight2 = new THREE.PointLight(0x0080ff, 0.8, 20)
  pointLight2.position.set(4, -2, 2)
  scene.add(pointLight2)

  // Grid helper
  const gridHelper = new THREE.GridHelper(30, 40, 0x00aaff, 0x001a33)
  gridHelper.position.y = -4
  gridHelper.material.opacity = 0.15
  gridHelper.material.transparent = true
  scene.add(gridHelper)

  // Floating particles
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(particleCount * 3)
  const velocities = []

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10
    velocities.push({
      x: (Math.random() - 0.5) * 0.015,
      y: (Math.random() - 0.5) * 0.015,
      z: (Math.random() - 0.5) * 0.01
    })
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const material = new THREE.PointsMaterial({
    color: 0x00f0ff,
    size: 0.12,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
  })

  particles = new THREE.Points(geometry, material)
  particles.userData = { velocities }
  scene.add(particles)

  // Connection lines
  const lineGeometry = new THREE.BufferGeometry()
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x00aaff,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
  })
  lines = new THREE.LineSegments(lineGeometry, lineMaterial)
  scene.add(lines)

  const handleResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  }
  window.addEventListener('resize', handleResize)

  animate()
}

const updateConnections = () => {
  const positions = particles.geometry.attributes.position.array
  const linePositions = []

  for (let i = 0; i < particleCount; i++) {
    let connections = 0
    for (let j = i + 1; j < particleCount; j++) {
      const dx = positions[i * 3] - positions[j * 3]
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1]
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2]
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

      if (dist < connectionDistance) {
        linePositions.push(
          positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
          positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
        )
        connections++
        if (connections >= maxConnections) break
      }
    }
  }

  lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
  lines.geometry.attributes.position.needsUpdate = true
}

const animate = () => {
  time += 0.01

  const positions = particles.geometry.attributes.position.array
  const velocities = particles.userData.velocities

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] += velocities[i].x
    positions[i * 3 + 1] += velocities[i].y
    positions[i * 3 + 2] += velocities[i].z

    // Boundary wrap
    if (positions[i * 3] > 9) positions[i * 3] = -9
    if (positions[i * 3] < -9) positions[i * 3] = 9
    if (positions[i * 3 + 1] > 6) positions[i * 3 + 1] = -6
    if (positions[i * 3 + 1] < -6) positions[i * 3 + 1] = 6
    if (positions[i * 3 + 2] > 5) positions[i * 3 + 2] = -5
    if (positions[i * 3 + 2] < -5) positions[i * 3 + 2] = 5
  }

  particles.geometry.attributes.position.needsUpdate = true
  particles.rotation.y = time * 0.03
  updateConnections()

  renderer.render(scene, camera)
  animationId = requestAnimationFrame(animate)
}

onMounted(() => {
  initThree()
})

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  if (renderer) {
    renderer.dispose()
    threeContainer.value?.removeChild(renderer.domElement)
  }
})
</script>

<style scoped>
.tech-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}
</style>
