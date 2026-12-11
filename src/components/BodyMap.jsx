import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Quaternion, Vector2, Vector3 } from 'three'
import { REGIONS } from '../data/regions'

// Figure is built in real-world proportions (metres, feet on y = 0).
const SKIN = '#e4bd98'
const SKIN_SHADE = '#d6a983'
const HOVER = '#7fb896'
const ACTIVE = '#c9974f'

const skinMaterial = {
  color: SKIN,
  roughness: 0.42,
  metalness: 0,
  clearcoat: 0.25,
  clearcoatRoughness: 0.4,
  sheen: 0.3,
  sheenColor: '#ffd9bd',
}

// Soft segment between two joints (used for arms and legs).
function Bone({ a, b, rA, rB }) {
  const { position, quaternion, length } = useMemo(() => {
    const A = new Vector3(...a)
    const B = new Vector3(...b)
    const dir = new Vector3().subVectors(B, A)
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize())
    return {
      position: A.clone().add(B).multiplyScalar(0.5).toArray(),
      quaternion: q.toArray(),
      length: dir.length(),
    }
  }, [a, b])
  return (
    <group>
      <mesh position={position} quaternion={quaternion}>
        <cylinderGeometry args={[rB, rA, length, 28, 1]} />
        <meshPhysicalMaterial {...skinMaterial} />
      </mesh>
      <mesh position={a}>
        <sphereGeometry args={[rA, 24, 24]} />
        <meshPhysicalMaterial {...skinMaterial} />
      </mesh>
      <mesh position={b}>
        <sphereGeometry args={[rB, 24, 24]} />
        <meshPhysicalMaterial {...skinMaterial} />
      </mesh>
    </group>
  )
}

// Clickable zone. Invisible until hovered or selected, then it glows softly over the body.
function Zone({ region, position, scale = [1, 1, 1], selected, hovered, onPick, onHover, kind = 'sphere' }) {
  const isSelected = selected === region
  const isHover = hovered === region
  const color = isSelected ? ACTIVE : HOVER
  const opacity = isSelected ? 0.42 : isHover ? 0.26 : 0
  return (
    <mesh
      position={position}
      scale={scale}
      onPointerOver={(e) => { e.stopPropagation(); onHover(region); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { onHover(null); document.body.style.cursor = 'auto' }}
      onClick={(e) => { e.stopPropagation(); onPick(region) }}
    >
      {kind === 'capsule' ? <capsuleGeometry args={[1, 1, 8, 16]} /> : <sphereGeometry args={[1, 32, 32]} />}
      <meshStandardMaterial color={color} transparent opacity={opacity} depthWrite={false} emissive={color} emissiveIntensity={isSelected ? 0.35 : 0.15} />
    </mesh>
  )
}

// Glowing hotspot that pulses so people know where to tap.
function Pin({ position, region, selected, onPick, onHover }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(1 + 0.25 * Math.sin(clock.elapsedTime * 3))
  })
  const active = selected === region
  return (
    <mesh
      ref={ref}
      position={position}
      onPointerOver={(e) => { e.stopPropagation(); onHover(region); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { onHover(null); document.body.style.cursor = 'auto' }}
      onClick={(e) => { e.stopPropagation(); onPick(region) }}
    >
      <sphereGeometry args={[0.018, 20, 20]} />
      <meshStandardMaterial
        color={active ? '#fff3d6' : '#f2b25c'}
        emissive={active ? '#f2b25c' : '#c77f22'}
        emissiveIntensity={active ? 1.4 : 0.9}
        transparent
        opacity={0.95}
      />
    </mesh>
  )
}

// Torso as one smooth lathe profile, flattened front-to-back.
const TORSO_PROFILE = [
  [0.001, 0.86], [0.15, 0.86], [0.17, 0.9], [0.178, 0.98], [0.165, 1.08], [0.155, 1.18],
  [0.17, 1.3], [0.2, 1.4], [0.19, 1.48], [0.12, 1.55], [0.075, 1.58], [0.001, 1.58],
].map(([r, y]) => new Vector2(r, y))

function Figure({ selected, hovered, onPick, onHover }) {
  const z = { selected, hovered, onPick, onHover }
  return (
    <group>
      {/* head and neck */}
      <mesh position={[0, 1.7, 0]} scale={[0.1, 0.122, 0.112]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshPhysicalMaterial {...skinMaterial} />
      </mesh>
      <mesh position={[0, 1.57, 0]}>
        <cylinderGeometry args={[0.052, 0.06, 0.12, 32]} />
        <meshPhysicalMaterial {...skinMaterial} />
      </mesh>

      {/* torso */}
      <mesh scale={[1, 1, 0.62]}>
        <latheGeometry args={[TORSO_PROFILE, 64]} />
        <meshPhysicalMaterial {...skinMaterial} />
      </mesh>

      {/* arms */}
      {[-1, 1].map((s) => (
        <group key={`arm-${s}`}>
          <Bone a={[s * 0.3, 1.44, 0]} b={[s * 0.36, 1.1, 0.02]} rA={0.058} rB={0.044} />
          <Bone a={[s * 0.36, 1.1, 0.02]} b={[s * 0.4, 0.8, 0.06]} rA={0.042} rB={0.032} />
          <mesh position={[s * 0.42, 0.66, 0.07]} scale={[0.045, 0.085, 0.028]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshPhysicalMaterial {...skinMaterial} />
          </mesh>
        </group>
      ))}

      {/* legs */}
      {[-1, 1].map((s) => (
        <group key={`leg-${s}`}>
          <Bone a={[s * 0.12, 0.9, 0]} b={[s * 0.125, 0.48, 0]} rA={0.095} rB={0.062} />
          <Bone a={[s * 0.125, 0.48, 0]} b={[s * 0.125, 0.08, 0]} rA={0.06} rB={0.04} />
          <mesh position={[s * 0.125, 0.05, 0.08]} scale={[0.05, 0.035, 0.12]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshPhysicalMaterial {...skinMaterial} />
          </mesh>
        </group>
      ))}

      {/* clickable zones, aligned with the body */}
      <Zone {...z} region="head" position={[0, 1.7, 0.02]} scale={[0.14, 0.17, 0.15]} />
      <Zone {...z} region="chest" position={[0, 1.36, 0.08]} scale={[0.2, 0.14, 0.13]} />
      <Zone {...z} region="stomach" position={[0, 1.14, 0.08]} scale={[0.17, 0.13, 0.12]} />
      <Zone {...z} region="liver" position={[-0.1, 1.17, 0.1]} scale={[0.085, 0.07, 0.06]} />
      <Zone {...z} region="kidney" position={[-0.19, 1.02, -0.02]} scale={[0.06, 0.1, 0.09]} />
      <Zone {...z} region="kidney" position={[0.19, 1.02, -0.02]} scale={[0.06, 0.1, 0.09]} />
      <Zone {...z} region="pelvis" position={[0, 0.92, 0.08]} scale={[0.19, 0.07, 0.12]} />
      <Zone {...z} region="spine" position={[0, 1.25, -0.1]} scale={[0.05, 0.3, 0.05]} kind="capsule" />
      <Zone {...z} region="joints" position={[-0.3, 1.44, 0]} scale={[0.09, 0.09, 0.09]} />
      <Zone {...z} region="joints" position={[0.3, 1.44, 0]} scale={[0.09, 0.09, 0.09]} />
      <Zone {...z} region="joints" position={[-0.125, 0.48, 0.05]} scale={[0.08, 0.08, 0.08]} />
      <Zone {...z} region="joints" position={[0.125, 0.48, 0.05]} scale={[0.08, 0.08, 0.08]} />
      <Zone {...z} region="legs" position={[-0.12, 0.7, 0.02]} scale={[0.1, 0.22, 0.1]} />
      <Zone {...z} region="legs" position={[0.12, 0.7, 0.02]} scale={[0.1, 0.22, 0.1]} />
      <Zone {...z} region="legs" position={[-0.12, 0.25, 0]} scale={[0.08, 0.2, 0.08]} />
      <Zone {...z} region="legs" position={[0.12, 0.25, 0]} scale={[0.08, 0.2, 0.08]} />
      <Zone {...z} region="feet" position={[-0.125, 0.05, 0.1]} scale={[0.07, 0.05, 0.14]} />
      <Zone {...z} region="feet" position={[0.125, 0.05, 0.1]} scale={[0.07, 0.05, 0.14]} />
      <Zone {...z} region="skin" position={[-0.4, 0.95, 0.07]} scale={[0.06, 0.17, 0.06]} />
      <Zone {...z} region="skin" position={[0.4, 0.95, 0.07]} scale={[0.06, 0.17, 0.06]} />

      {/* hotspots */}
      {REGIONS.flatMap((r) =>
        r.pins.map((pos, i) => (
          <Pin key={`${r.id}-${i}`} position={pos} region={r.id} selected={selected} onPick={onPick} onHover={onHover} />
        )),
      )}
    </group>
  )
}

export default function BodyMap({ selected, onSelect, onHoverChange }) {
  const [hovered, setHovered] = useState(null)
  const handleHover = (id) => {
    setHovered(id)
    onHoverChange?.(id)
  }
  const label = REGIONS.find((r) => r.id === hovered)?.label

  return (
    <div className="bodymap">
      <Canvas camera={{ position: [0, 1.0, window.innerWidth < 640 ? 3.9 : 3.1], fov: 36 }} dpr={[1, 2]}>
        <hemisphereLight args={['#ffffff', '#e9efe9', 0.9]} />
        <directionalLight position={[2, 3, 4]} intensity={1.2} />
        <directionalLight position={[-3, 1.5, -2]} intensity={0.4} />
        <Figure selected={selected} hovered={hovered} onPick={onSelect} onHover={handleHover} />
        <ContactShadows position={[0, -0.01, 0]} opacity={0.35} scale={2.4} blur={2.6} far={1} />
        <OrbitControls
          target={[0, 0.9, 0]}
          enablePan={false}
          minDistance={2.4}
          maxDistance={5}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
      <div className="bodymap-label" aria-live="polite">
        {label ? `${label}, click to select` : 'Drag to rotate, tap a glowing point'}
      </div>
    </div>
  )
}
