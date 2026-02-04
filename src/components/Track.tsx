import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

export function Track() {
  const segments = []

  // Create a series of segments
  for (let i = 0; i < 20; i++) {
    segments.push(
      <RigidBody key={i} type="fixed" position={[0, -0.5, -i * 50]}>
        <mesh receiveShadow>
          <boxGeometry args={[20, 1, 50]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#111" : "#151515"} />
        </mesh>
        {/* Side Glow */}
        <mesh position={[10.1, 0.5, 0]}>
          <boxGeometry args={[0.2, 1, 50]} />
          <meshStandardMaterial color="#0ff" emissive="#0ff" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[-10.1, 0.5, 0]}>
          <boxGeometry args={[0.2, 1, 50]} />
          <meshStandardMaterial color="#0ff" emissive="#0ff" emissiveIntensity={0.5} />
        </mesh>
      </RigidBody>
    )
  }

  return (
    <group>
      {segments}

      {/* A "Loop" or big jump */}
      <group position={[0, 0, -1000]}>
        <RigidBody type="fixed" rotation={[Math.PI / 6, 0, 0]} position={[0, 10, -25]}>
           <mesh>
             <boxGeometry args={[20, 1, 50]} />
             <meshStandardMaterial color="#222" />
           </mesh>
        </RigidBody>
        <RigidBody type="fixed" rotation={[-Math.PI / 6, 0, 0]} position={[0, 10, -75]}>
           <mesh>
             <boxGeometry args={[20, 1, 50]} />
             <meshStandardMaterial color="#222" />
           </mesh>
        </RigidBody>
      </group>

      {/* Speed Boost Pad */}
      <RigidBody type="fixed" position={[0, -0.4, -200]}>
        <mesh>
          <planeGeometry args={[10, 10]} rotation={[-Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#ff0" emissive="#ff0" emissiveIntensity={2} />
        </mesh>
      </RigidBody>
    </group>
  )
}
