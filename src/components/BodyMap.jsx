import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import { REGIONS } from '../data/regions'

const SKIN = '#e8c7a5'
const HOVER = '#9fd0b4'
const ACTIVE = '#d4a25c'

// One body part. If `region` is set, the part is clickable and highlights on hover/selection.
function Part({ region, kind = 'sphere', args, position, rotation = [0, 0, 0], scale = [1, 1, 1], selected, hovered, onPick, onHover }) {
  const interactive = Boolean(region)
  const color = interactive && selected === region ? ACTIVE : interactive && hovered === region ? HOVER : SKIN
  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={scale}
      onPointerOver={interactive ? (e) => { e.stopPropagation(); onHover(region); document.body.style.cursor = 'pointer' } : undefined}
      onPointerOut={interactive ? () => { onHover(null); document.body.style.cursor = 'auto' } : undefined}
      onClick={interactive ? (e) => { e.stopPropagation(); onPick(region) } : undefined}
    >
      {kind === 'capsule' ? <capsuleGeometry args={args} /> : <sphereGeometry args={args} />}
      <meshStandardMaterial color={color} roughness={0.5} metalness={0.02} emissive={selected === region ? '#4a3210' : '#000000'} />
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
      <sphereGeometry args={[0.035, 20, 20]} />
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

function Figure({ selected, hovered, onPick, onHover }) {
  const p = { selected, hovered, onPick, onHover }
  return (
    <group position={[0, -0.05, 0]}>
      {/* head & neck */}
      <Part {...p} region="head" args={[0.14, 32, 32]} position={[0, 1.78, 0]} />
      <Part {...p} kind="capsule" args={[0.05, 0.12, 6, 14]} position={[0, 1.58, 0]} />
      {/* torso */}
      <Part {...p} region="chest" args={[1, 32, 32]} position={[0, 1.36, 0]} scale={[0.3, 0.26, 0.18]} />
      <Part {...p} region="stomach" args={[1, 32, 32]} position={[0, 1.08, 0]} scale={[0.26, 0.22, 0.17]} />
      <Part {...p} region="liver" args={[1, 24, 24]} position={[-0.13, 1.14, 0.12]} scale={[0.1, 0.08, 0.06]} />
      <Part {...p} region="pelvis" args={[1, 32, 32]} position={[0, 0.84, 0]} scale={[0.28, 0.14, 0.17]} />
      <Part {...p} region="kidney" args={[1, 24, 24]} position={[-0.25, 1.0, -0.02]} scale={[0.07, 0.12, 0.12]} />
      <Part {...p} region="kidney" args={[1, 24, 24]} position={[0.25, 1.0, -0.02]} scale={[0.07, 0.12, 0.12]} />
      <Part {...p} region="spine" kind="capsule" args={[0.035, 0.5, 6, 14]} position={[0, 1.22, -0.18]} />
      {/* shoulders & arms */}
      <Part {...p} region="joints" args={[0.1, 24, 24]} position={[-0.37, 1.44, 0]} />
      <Part {...p} region="joints" args={[0.1, 24, 24]} position={[0.37, 1.44, 0]} />
      <Part {...p} kind="capsule" args={[0.06, 0.36, 6, 14]} position={[-0.46, 1.2, 0]} rotation={[0, 0, 0.12]} />
      <Part {...p} kind="capsule" args={[0.06, 0.36, 6, 14]} position={[0.46, 1.2, 0]} rotation={[0, 0, -0.12]} />
      <Part {...p} region="skin" kind="capsule" args={[0.05, 0.34, 6, 14]} position={[-0.52, 0.8, 0.02]} rotation={[0, 0, 0.06]} />
      <Part {...p} region="skin" kind="capsule" args={[0.05, 0.34, 6, 14]} position={[0.52, 0.8, 0.02]} rotation={[0, 0, -0.06]} />
      <Part {...p} args={[0.06, 16, 16]} position={[-0.56, 0.5, 0.02]} />
      <Part {...p} args={[0.06, 16, 16]} position={[0.56, 0.5, 0.02]} />
      {/* legs & feet */}
      <Part {...p} region="legs" kind="capsule" args={[0.1, 0.42, 6, 14]} position={[-0.14, 0.6, 0]} />
      <Part {...p} region="legs" kind="capsule" args={[0.1, 0.42, 6, 14]} position={[0.14, 0.6, 0]} />
      <Part {...p} region="joints" args={[0.085, 20, 20]} position={[-0.14, 0.28, 0.02]} />
      <Part {...p} region="joints" args={[0.085, 20, 20]} position={[0.14, 0.28, 0.02]} />
      <Part {...p} region="legs" kind="capsule" args={[0.07, 0.38, 6, 14]} position={[-0.14, 0.02, -0.01]} />
      <Part {...p} region="legs" kind="capsule" args={[0.07, 0.38, 6, 14]} position={[0.14, 0.02, -0.01]} />
      <Part {...p} region="feet" args={[0.08, 20, 20]} position={[-0.14, -0.3, 0.06]} scale={[1, 0.6, 1.8]} />
      <Part {...p} region="feet" args={[0.08, 20, 20]} position={[0.14, -0.3, 0.06]} scale={[1, 0.6, 1.8]} />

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
      <Canvas camera={{ position: [0, 0.9, 3.6], fov: 38 }} shadows dpr={[1, 2]}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 3, 4]} intensity={1.1} />
        <directionalLight position={[-3, 1, -2]} intensity={0.35} />
        <Figure selected={selected} hovered={hovered} onPick={onSelect} onHover={handleHover} />
        <ContactShadows position={[0, -0.42, 0]} opacity={0.35} scale={3} blur={2.4} far={1.2} />
        <OrbitControls
          target={[0, 0.75, 0]}
          enablePan={false}
          minDistance={2.4}
          maxDistance={5}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
      <div className="bodymap-label" aria-live="polite">
        {label ? `${label} — click to select` : 'Drag to rotate · tap a glowing point'}
      </div>
    </div>
  )
}
