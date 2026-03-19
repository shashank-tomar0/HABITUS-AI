"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import type { PlacedItem } from "@/lib/store"

const Stage = dynamic(() => import("react-konva").then((m) => m.Stage), { ssr: false })
const Layer = dynamic(() => import("react-konva").then((m) => m.Layer), { ssr: false })
const Line = dynamic(() => import("react-konva").then((m) => m.Line), { ssr: false })
const Rect = dynamic(() => import("react-konva").then((m) => m.Rect), { ssr: false })
const Group = dynamic(() => import("react-konva").then((m) => m.Group), { ssr: false })
const Text = dynamic(() => import("react-konva").then((m) => m.Text), { ssr: false })

interface RoomCanvasProps {
  floorPolygon: { x: number; y: number }[]
  placedItems: PlacedItem[]
  onItemMove?: (id: string, x: number, y: number) => void
  onItemRotate?: (id: string, rotation: number) => void
  onItemSelect?: (id: string) => void
  width?: number
  height?: number
}

const GRID_SIZE = 20
const SCALE = 0.8

function snapToGrid(val: number) {
  return Math.round(val / GRID_SIZE) * GRID_SIZE
}

function checkCollision(
  item: { x: number; y: number; width: number; depth: number; id: string },
  others: PlacedItem[]
) {
  for (const other of others) {
    if (other.id === item.id) continue
    const overlapX = item.x < other.x + other.width * SCALE && item.x + item.width * SCALE > other.x
    const overlapY = item.y < other.y + other.depth * SCALE && item.y + item.depth * SCALE > other.y
    if (overlapX && overlapY) return true
  }
  return false
}

export function RoomCanvas({
  floorPolygon,
  placedItems,
  onItemMove,
  onItemSelect,
  width = 600,
  height = 450,
}: RoomCanvasProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({})

  const floorPoints = floorPolygon.flatMap((p) => [p.x * SCALE, p.y * SCALE])

  return (
    <div className="border border-[var(--border-color)] rounded-lg overflow-hidden bg-[#0a0a0a]">
      <Stage width={width} height={height}>
        <Layer>
          {/* Grid */}
          {Array.from({ length: Math.ceil(width / GRID_SIZE) }, (_, i) => (
            <Line
              key={`gv-${i}`}
              points={[i * GRID_SIZE, 0, i * GRID_SIZE, height]}
              stroke="#1a1a1a"
              strokeWidth={0.5}
            />
          ))}
          {Array.from({ length: Math.ceil(height / GRID_SIZE) }, (_, i) => (
            <Line
              key={`gh-${i}`}
              points={[0, i * GRID_SIZE, width, i * GRID_SIZE]}
              stroke="#1a1a1a"
              strokeWidth={0.5}
            />
          ))}

          {/* Floor polygon */}
          <Line
            points={floorPoints}
            closed
            stroke="#444"
            strokeWidth={2}
            fill="rgba(255,255,255,0.03)"
          />

          {/* Placed items */}
          {placedItems.map((item) => {
            const pos = positions[item.id] || { x: item.x * SCALE, y: item.y * SCALE }
            const isSelected = selectedId === item.id
            return (
              <Group
                key={item.id}
                x={pos.x}
                y={pos.y}
                draggable
                onDragEnd={(e) => {
                  const newX = snapToGrid(e.target.x())
                  const newY = snapToGrid(e.target.y())
                  const collision = checkCollision(
                    { ...item, x: newX, y: newY },
                    placedItems.map((p) =>
                      p.id === item.id ? p : { ...p, x: (positions[p.id]?.x ?? p.x * SCALE), y: (positions[p.id]?.y ?? p.y * SCALE) }
                    )
                  )
                  if (collision) {
                    e.target.x(pos.x)
                    e.target.y(pos.y)
                    return
                  }
                  setPositions((prev) => ({ ...prev, [item.id]: { x: newX, y: newY } }))
                  onItemMove?.(item.id, newX / SCALE, newY / SCALE)
                }}
                onClick={() => {
                  setSelectedId(item.id)
                  onItemSelect?.(item.id)
                }}
              >
                <Rect
                  width={item.width * SCALE}
                  height={item.depth * SCALE}
                  fill={isSelected ? "#1a3a5c" : "#1e1e1e"}
                  stroke={isSelected ? "#3b82f6" : "#444"}
                  strokeWidth={isSelected ? 2 : 1}
                  cornerRadius={4}
                />
                <Text
                  text={item.name}
                  width={item.width * SCALE}
                  height={item.depth * SCALE}
                  align="center"
                  verticalAlign="middle"
                  fontSize={11}
                  fill="#ccc"
                />
              </Group>
            )
          })}
        </Layer>
      </Stage>
    </div>
  )
}
