"use client"

import Image from "next/image"
import { useState } from "react"
import { useStore } from "@/lib/store"

interface RenderViewerProps {
  renderUrl: string
  onTap?: (x: number, y: number) => void
  isEditing?: boolean
}

export function RenderViewer({ renderUrl, onTap, isEditing = false }: RenderViewerProps) {
  const originalRenderUrl = useStore((s) => s.originalRenderUrl)
  const [showOriginal, setShowOriginal] = useState(false)
  const [tapPosition, setTapPosition] = useState<{ x: number; y: number } | null>(null)

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditing) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setTapPosition({ x, y })
    onTap?.(x, y)
  }

  const displayUrl = showOriginal && originalRenderUrl ? originalRenderUrl : renderUrl

  return (
    <div className="space-y-3">
      <div
        className={`relative overflow-hidden rounded-lg border border-[var(--border-color)] ${isEditing ? "cursor-crosshair" : "cursor-default"
          }`}
        onClick={handleClick}
      >
        {displayUrl ? (
          <Image
            src={displayUrl}
            alt="Room render"
            width={1200}
            height={800}
            className="w-full h-auto object-cover"
            unoptimized
          />
        ) : (
          <div className="w-full h-[800px] flex flex-col items-center justify-center bg-[var(--card)] text-[var(--muted-foreground)]">
            <span className="text-sm">No image available</span>
          </div>
        )}

        {/* Tap position indicator */}
        {tapPosition && isEditing && (
          <div
            className="absolute pointer-events-none"
            style={{
              left: `${tapPosition.x}%`,
              top: `${tapPosition.y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="w-8 h-8 rounded-full border-2 border-white animate-ping opacity-75" />
            <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-white" />
          </div>
        )}

        {/* Edit mode indicator */}
        {isEditing && (
          <div className="absolute top-3 right-3 bg-warning/90 text-black text-xs font-medium px-2 py-1 rounded">
            Tap to select object
          </div>
        )}
      </div>

      {/* Before/After toggle */}
      {originalRenderUrl && originalRenderUrl !== renderUrl && (
        <button
          onClick={() => setShowOriginal(!showOriginal)}
          className="w-full py-2 px-4 border border-[var(--border-color)] rounded-lg text-sm text-foreground hover:bg-[var(--secondary)] transition-colors"
        >
          {showOriginal ? "Show Edited" : "Show Original"}
        </button>
      )}
    </div>
  )
}
