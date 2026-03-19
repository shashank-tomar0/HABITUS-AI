"use client"

import { Suspense, lazy, useEffect, useState } from 'react'
const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
}

export function SplineScene({ scene, className }: SplineSceneProps) {
  const [hasWebGL, setHasWebGL] = useState<boolean | null>(null)

  useEffect(() => {
    const checkWebGL = () => {
      try {
        const canvas = document.createElement("canvas")
        return !!(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")))
      } catch (e) {
        return false
      }
    }
    setHasWebGL(checkWebGL())
  }, [])

  if (hasWebGL === false) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-zinc-900/50 rounded-2xl border border-white/5 text-neutral-500 text-sm p-8 text-center">
        WebGL is not available in your browser.
        Please enable hardware acceleration to view the 3D scene.
      </div>
    )
  }

  return (
    <Suspense
      fallback={
        <div className="w-full h-full flex items-center justify-center">
          <span className="loader"></span>
        </div>
      }
    >
      {hasWebGL && (
        <Spline
          scene={scene}
          className={className}
        />
      )}
    </Suspense>
  )
}
