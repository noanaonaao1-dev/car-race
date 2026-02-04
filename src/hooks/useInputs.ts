import { useState, useEffect, useCallback } from 'react'

export function useInputs() {
  const [inputs, setInputs] = useState({
    forward: false,
    turn: 0,
  })

  const setForward = useCallback((val: boolean) => {
    setInputs(prev => ({ ...prev, forward: val }))
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') setInputs(prev => ({ ...prev, forward: true }))
      if (e.key === 'ArrowLeft' || e.key === 'a') setInputs(prev => ({ ...prev, turn: -1 }))
      if (e.key === 'ArrowRight' || e.key === 'd') setInputs(prev => ({ ...prev, turn: 1 }))
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') setInputs(prev => ({ ...prev, forward: false }))
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowRight' || e.key === 'd') {
        setInputs(prev => ({ ...prev, turn: 0 }))
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null) {
        let tilt = e.gamma / 45
        if (tilt > 1) tilt = 1
        if (tilt < -1) tilt = -1
        setInputs(prev => ({ ...prev, turn: tilt }))
      }
    }

    const requestPermission = () => {
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        (DeviceOrientationEvent as any).requestPermission()
          .then((state: string) => {
            if (state === 'granted') {
              window.addEventListener('deviceorientation', handleOrientation)
            }
          })
      } else {
        window.addEventListener('deviceorientation', handleOrientation)
      }
    }

    window.addEventListener('click', requestPermission, { once: true })

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('deviceorientation', handleOrientation)
    }
  }, [])

  return { inputs, setForward }
}
