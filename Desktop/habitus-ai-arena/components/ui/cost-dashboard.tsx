"use client"

import { useMemo } from "react"
import type { Product } from "@/lib/store"

interface CostDashboardProps {
  products: Product[]
}

const CATEGORY_COLORS: Record<string, string> = {
  sofa: "#3B82F6",
  table: "#10B981",
  chair: "#F59E0B",
  lighting: "#8B5CF6",
  storage: "#EC4899",
  bed: "#6366F1",
  decor: "#14B8A6",
}

export function CostDashboard({ products }: CostDashboardProps) {
  const { total, categories, segments } = useMemo(() => {
    const cats: Record<string, { total: number; count: number }> = {}
    let total = 0

    products.forEach((p) => {
      total += p.price
      if (!cats[p.category]) cats[p.category] = { total: 0, count: 0 }
      cats[p.category].total += p.price
      cats[p.category].count += 1
    })

    const sorted = Object.entries(cats).sort((a, b) => b[1].total - a[1].total)

    // Build pie segments
    let angle = 0
    const segs = sorted.map(([cat, data]) => {
      const pct = total > 0 ? data.total / total : 0
      const seg = { cat, pct, startAngle: angle, endAngle: angle + pct * 360, color: CATEGORY_COLORS[cat] || "#888" }
      angle += pct * 360
      return seg
    })

    return { total, categories: sorted, segments: segs }
  }, [products])

  // Build conic-gradient for pie chart
  const conicStops = segments
    .map((s) => `${s.color} ${s.startAngle}deg ${s.endAngle}deg`)
    .join(", ")

  return (
    <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
      <h3 className="text-sm font-medium text-foreground mb-3">Cost Breakdown</h3>

      <div className="flex items-center gap-4">
        {/* Pie chart */}
        <div
          className="w-24 h-24 rounded-full shrink-0 relative"
          style={{
            background: products.length > 0 ? `conic-gradient(${conicStops})` : "var(--muted)",
          }}
        >
          <div className="absolute inset-2 rounded-full bg-[var(--card)] flex items-center justify-center">
            <div className="text-center">
              <p className="text-xs font-bold text-foreground">₹{(total / 1000).toFixed(0)}K</p>
              <p className="text-[8px] text-[var(--muted-foreground)]">Total</p>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-1.5">
          {categories.map(([cat, data]) => (
            <div key={cat} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ background: CATEGORY_COLORS[cat] || "#888" }}
                />
                <span className="text-foreground capitalize">{cat}</span>
                <span className="text-[var(--muted-foreground)]">({data.count})</span>
              </div>
              <span className="font-medium text-foreground">₹{data.total.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Budget tip */}
      {total > 100000 && products.some(p => p.category === 'sofa') && (
        <div className="mt-3 p-2 bg-yellow-500/10 rounded-lg">
          <p className="text-[10px] text-yellow-400">
            💡 Tip: Consider a more affordable sofa to optimize your space within budget.
          </p>
        </div>
      )}
    </div>
  )
}
