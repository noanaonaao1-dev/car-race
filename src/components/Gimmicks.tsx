import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function LaserCutter({ position }: { position: [number, number, number] }) {
  const laserRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (laserRef.current) {
      laserRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * Math.PI / 4
    }
  })

  return (
    <group position={position} ref={laserRef}>
      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[30, 0.2, 0.2]} />
        <meshStandardMaterial color="red" emissive="red" emissiveIntensity={5} />
      </mesh>
      <RigidBody type="fixed" sensor onIntersectionEnter={() => console.log("Hit Laser!")}>
        <CuboidCollider args={[15, 0.1, 0.1]} position={[0, 5, 0]} />
      </RigidBody>
    </group>
  )
}

export function ZeroGZone({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[40, 20, 100]} />
        <meshStandardMaterial color="#00f" transparent opacity={0.1} />
      </mesh>
      <RigidBody type="fixed" sensor onIntersectionEnter={() => console.log("Enter ZeroG")}>
        <CuboidCollider args={[20, 10, 50]} />
      </RigidBody>
    </group>
  )
}
