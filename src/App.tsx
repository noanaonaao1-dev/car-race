import { Suspense, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Physics, RigidBody } from '@react-three/rapier'
import { PerspectiveCamera, Sky, Stars, Environment } from '@react-three/drei'
import { Vehicle } from './components/Vehicle'
import { Track } from './components/Track'
import { LaserCutter, ZeroGZone } from './components/Gimmicks'
import { useInputs } from './hooks/useInputs'
import * as THREE from 'three'
import './App.css'

function Scene({ inputs, onUpdateFluid, onGameOver }: { inputs: any, onUpdateFluid: (v: number) => void, onGameOver: () => void }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 5, 10]} />
      <Sky sunPosition={[100, 20, 100]} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <Environment preset="night" />
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />

      <Physics gravity={[0, -9.81, 0]}>
        {/* Ground */}
        <Track />
        <LaserCutter position={[0, 0, -300]} />
        <ZeroGZone position={[0, 0, -600]} />
        <Vehicle joystick={inputs} onUpdateFluid={onUpdateFluid} onGameOver={onGameOver} />
      </Physics>
    </>
  )
}

type GameState = 'START' | 'PLAYING' | 'GAMEOVER'

function App() {
  const { inputs, setForward } = useInputs()
  const [fluid, setFluid] = useState(0)
  const [gameState, setGameState] = useState<GameState>('START')
  const [seed, setSeed] = useState('default')
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth)

  useEffect(() => {
    // Fetch Daily Seed
    fetch('https://glide-fluid-backend.your-subdomain.workers.dev/api/seed')
      .then(res => res.json())
      .then(data => setSeed(data.seed))
      .catch(() => setSeed(new Date().toISOString().split('T')[0]))

    const handleResize = () => setIsPortrait(window.innerHeight > window.innerWidth)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <Canvas shadows>
        <Suspense fallback={null}>
          <Scene inputs={inputs} onUpdateFluid={setFluid} onGameOver={() => setGameState('GAMEOVER')} />
        </Suspense>
      </Canvas>
      <div className="ui-overlay">
        {gameState === 'START' && (
          <div className="title-screen">
            <h1>GLIDE FLUID</h1>
            <p className="subtitle">近未来レーシング</p>
            {isPortrait ? (
              <div className="orientation-warning">
                デバイスを横向きにしてください
              </div>
            ) : (
              <div className="ritual" onClick={() => setGameState('PLAYING')}>
                <span>タップして同期・開始</span>
              </div>
            )}
          </div>
        )}

        {gameState === 'PLAYING' && (
          <>
            <div className="hud">
              <div className="controls-hint">傾けてステアリング操作</div>
              <div className="fluid-container">
                <div className="fluid-label">FLUID FLOW（流動性）</div>
                <div className="fluid-bar-bg">
                  <div className="fluid-bar-fill" style={{ width: `${fluid}%`, background: fluid > 50 ? '#0ff' : '#088' }}></div>
                </div>
              </div>
            </div>
          </>
        )}

        {gameState === 'GAMEOVER' && (
          <div className="game-over">
            <h1>ゴール！</h1>
            <p>称号: 聖なる滑空者</p>
            <button className="retry-btn" onClick={() => setGameState('START')}>再挑戦</button>
          </div>
        )}
      </div>
      {gameState === 'PLAYING' && (
        <div
          className="accel-button"
          onPointerDown={() => setForward(true)}
          onPointerUp={() => setForward(false)}
          onPointerLeave={() => setForward(false)}
        >
          アクセル
        </div>
      )}
    </div>
  )
}

export default App
