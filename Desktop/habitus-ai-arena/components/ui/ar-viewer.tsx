"use client"

import { useEffect, useState } from "react"
import { Sparkles, Box } from "lucide-react"

interface ARViewerProps {
  modelUrl: string
  posterUrl?: string
  alt?: string
}

export function ARViewer({ modelUrl, posterUrl, alt = "A 3D model of furniture" }: ARViewerProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    // Dynamically import the model-viewer element to avoid SSR issues
    import("@google/model-viewer")
  }, [])

  if (!isMounted) return <div className="w-full h-64 bg-muted animate-pulse rounded-xl" />

  return (
    <div className="relative w-full h-[400px] bg-[var(--card)] rounded-xl overflow-hidden border border-[var(--border-color)] group">
      {/* @ts-ignore - model-viewer is a custom web component */}
      <model-viewer
        src={modelUrl}
        ios-src={modelUrl.replace(".glb", ".usdz")}
        poster={posterUrl}
        alt={alt}
        shadow-intensity="1"
        camera-controls
        auto-rotate
        ar
        ar-modes="webxr scene-viewer quick-look"
        style={{ width: "100%", height: "100%" }}
      >
        <button
          slot="ar-button"
          className="absolute bottom-4 right-4 bg-foreground text-background px-4 py-2 rounded-lg font-medium shadow-xl flex items-center gap-2"
        >
          <Box className="w-4 h-4" />
          View in Space (AR)
        </button>
      </model-viewer>
    </div>
  )
}
