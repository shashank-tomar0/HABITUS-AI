"use client"

import { useEffect, useRef } from "react"

interface DesignScoreProps {
  scores: {
    harmony: number
    spaceUtilization: number
    styleConsistency: number
    colorBalance: number
    vastu: number
  }
}

const LABELS = [
  { key: "harmony", label: "Harmony" },
  { key: "spaceUtilization", label: "Space" },
  { key: "styleConsistency", label: "Style" },
  { key: "colorBalance", label: "Color" },
  { key: "vastu", label: "Vastu" },
]

export function DesignScore({ scores }: DesignScoreProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const avg = Math.round(
    (scores.harmony + scores.spaceUtilization + scores.styleConsistency + scores.colorBalance + scores.vastu) / 5
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const size = 220
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    ctx.scale(dpr, dpr)

    const cx = size / 2
    const cy = size / 2
    const maxR = 85
    const levels = 5
    const sides = 5

    // Draw grid
    for (let l = 1; l <= levels; l++) {
      const r = (maxR / levels) * l
      ctx.beginPath()
      for (let i = 0; i <= sides; i++) {
        const angle = (Math.PI * 2 * i) / sides - Math.PI / 2
        const x = cx + r * Math.cos(angle)
        const y = cy + r * Math.sin(angle)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.strokeStyle = l === levels ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)"
      ctx.lineWidth = 1
      ctx.stroke()
    }

    // Draw axes
    for (let i = 0; i < sides; i++) {
      const angle = (Math.PI * 2 * i) / sides - Math.PI / 2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + maxR * Math.cos(angle), cy + maxR * Math.sin(angle))
      ctx.strokeStyle = "rgba(255,255,255,0.08)"
      ctx.lineWidth = 1
      ctx.stroke()
    }

    // Draw data polygon
    const values = [scores.harmony, scores.spaceUtilization, scores.styleConsistency, scores.colorBalance, scores.vastu]
    ctx.beginPath()
    for (let i = 0; i <= sides; i++) {
      const idx = i % sides
      const angle = (Math.PI * 2 * idx) / sides - Math.PI / 2
      const r = (values[idx] / 100) * maxR
      const x = cx + r * Math.cos(angle)
      const y = cy + r * Math.sin(angle)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fillStyle = "rgba(59, 130, 246, 0.2)"
    ctx.fill()
    ctx.strokeStyle = "rgba(59, 130, 246, 0.8)"
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw dots
    for (let i = 0; i < sides; i++) {
      const angle = (Math.PI * 2 * i) / sides - Math.PI / 2
      const r = (values[i] / 100) * maxR
      ctx.beginPath()
      ctx.arc(cx + r * Math.cos(angle), cy + r * Math.sin(angle), 4, 0, Math.PI * 2)
      ctx.fillStyle = "rgba(59, 130, 246, 1)"
      ctx.fill()
    }

    // Draw labels
    ctx.font = "11px system-ui, sans-serif"
    ctx.textAlign = "center"
    ctx.fillStyle = "rgba(255,255,255,0.6)"
    for (let i = 0; i < sides; i++) {
      const angle = (Math.PI * 2 * i) / sides - Math.PI / 2
      const lx = cx + (maxR + 18) * Math.cos(angle)
      const ly = cy + (maxR + 18) * Math.sin(angle)
      ctx.fillText(LABELS[i].label, lx, ly + 4)
    }
  }, [scores])

  return (
    <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-foreground">AI Design Score</h3>
        <div className={`text-2xl font-bold ${avg >= 80 ? "text-green-400" : avg >= 60 ? "text-yellow-400" : "text-red-400"}`}>
          {avg}<span className="text-xs font-normal text-[var(--muted-foreground)]">/100</span>
        </div>
      </div>

      <div className="flex justify-center">
        <canvas ref={canvasRef} />
      </div>

      <div className="mt-3 grid grid-cols-5 gap-1 text-center">
        {LABELS.map(({ key, label }) => (
          <div key={key}>
            <p className="text-sm font-bold text-foreground">{scores[key as keyof typeof scores]}</p>
            <p className="text-[9px] text-[var(--muted-foreground)]">{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
