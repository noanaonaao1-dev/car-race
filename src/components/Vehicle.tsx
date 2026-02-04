import { useFrame } from '@react-three/fiber'
import { RigidBody, useRapier, CuboidCollider } from '@react-three/rapier'
import { useRef, useState } from 'react'
import * as THREE from 'three'

export function Vehicle({ joystick, onUpdateFluid, onGameOver }: { joystick: any, onUpdateFluid: (v: number) => void, onGameOver: () => void }) {
  const chassisRef = useRef<any>(null)
  const [localFluid, setLocalFluid] = useState(0)

  const BASE_ACCEL = 2000
  const MAX_VELOCITY = 30
  const BOOST_MAX_VELOCITY = 60
  const TURN_TORQUE = 20
  const STABILIZATION_STRENGTH = 10

  useFrame((state, delta) => {
    if (!chassisRef.current) return

    const chassis = chassisRef.current
    const position = chassis.translation()
    const rotation = chassis.rotation()
    const velocity = chassis.linvel()
    const angVel = chassis.angvel()
    const speed = new THREE.Vector3(velocity.x, velocity.y, velocity.z).length()

    const q = new THREE.Quaternion(rotation.x, rotation.y, rotation.z, rotation.w)

    // Update Fluid (Flow)
    let nextFluid = localFluid
    if (speed > 10) {
      nextFluid += delta * 15
    } else {
      nextFluid -= delta * 10
    }
    nextFluid = Math.max(0, Math.min(100, nextFluid))
    if (Math.abs(nextFluid - localFluid) > 0.5) {
       setLocalFluid(nextFluid)
       onUpdateFluid(nextFluid)
    }

    // Camera follow
    const cameraOffset = new THREE.Vector3(0, 3, 8)
    const worldCameraOffset = cameraOffset.applyQuaternion(q)
    const cameraPosition = new THREE.Vector3(position.x, position.y, position.z).add(worldCameraOffset)

    state.camera.position.lerp(cameraPosition, 0.1)
    state.camera.lookAt(position.x, position.y, position.z)

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(q)
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q)
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q)

    // Acceleration with Boost
    if (joystick.forward) {
      const currentMax = localFluid > 50 ? BOOST_MAX_VELOCITY : MAX_VELOCITY
      const accel = localFluid > 50 ? BASE_ACCEL * 1.5 : BASE_ACCEL
      if (speed < currentMax) {
        chassis.applyImpulse(forward.multiplyScalar(accel * delta), true)
      }
    }

    // Steering (Rotational Torque)
    if (Math.abs(joystick.turn) > 0.01) {
      // Apply torque around the local UP axis
      const torque = up.clone().multiplyScalar(-joystick.turn * TURN_TORQUE * delta)
      chassis.applyTorqueImpulse(torque, true)

      // Also apply a small lateral impulse to help turning at speed (centripetal-like)
      if (speed > 5) {
         const lateral = right.clone().multiplyScalar(joystick.turn * speed * 5 * delta)
         chassis.applyImpulse(lateral, true)
      }
    }

    // Stabilization (Align with world UP)
    const worldUp = new THREE.Vector3(0, 1, 0)
    const torqueAxis = new THREE.Vector3().crossVectors(up, worldUp)
    const angle = up.angleTo(worldUp)
    if (angle > 0.01) {
       chassis.applyTorqueImpulse(torqueAxis.multiplyScalar(angle * STABILIZATION_STRENGTH * delta), true)
    }

    // Angular Damping (manual to prevent infinite spin if needed)
    chassis.setAngvel({ x: angVel.x * 0.95, y: angVel.y * 0.95, z: angVel.z * 0.95 }, true)

    // Out of bounds
    if (position.y < -10) {
      onGameOver()
    }
  })

  return (
    <RigidBody
      ref={chassisRef}
      colliders={false}
      position={[0, 2, 0]}
      mass={1}
      angularDamping={0.5}
      linearDamping={0.5}
    >
      <CuboidCollider args={[0.8, 0.4, 1.5]} />
      {/* Car Body */}
      <mesh castShadow>
        <boxGeometry args={[1.6, 0.8, 3]} />
        <meshStandardMaterial
          color={localFluid > 50 ? "#fff" : "#0ff"}
          emissive={localFluid > 50 ? "#0ff" : "#004444"}
          emissiveIntensity={localFluid > 50 ? 2 : 0.5}
        />
      </mesh>
      {/* Cockpit */}
      <mesh position={[0, 0.5, -0.2]}>
        <boxGeometry args={[1, 0.5, 1]} />
        <meshStandardMaterial color="#333" transparent opacity={0.7} />
      </mesh>
      {/* Glow under the car */}
      <pointLight position={[0, -0.5, 0]} intensity={localFluid > 50 ? 2 : 0.5} color="#0ff" />
    </RigidBody>
  )
}
