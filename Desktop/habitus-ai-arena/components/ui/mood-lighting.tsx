"use client"

import { Sun, Sunset, Moon, CloudSun } from "lucide-react"

interface MoodLightingProps {
  currentMood: string
  onChange: (mood: string) => void
  disabled?: boolean
}

const MOODS = [
  { id: "morning", label: "Morning", icon: CloudSun, color: "text-blue-400" },
  { id: "afternoon", label: "Afternoon", icon: Sun, color: "text-amber-400" },
  { id: "evening", label: "Evening", icon: Sunset, color: "text-orange-500" },
  { id: "night", label: "Night", icon: Moon, color: "text-indigo-400" },
]

export function MoodLighting({ currentMood, onChange, disabled }: MoodLightingProps) {
  return (
    <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
      <h3 className="text-sm font-medium text-foreground mb-3">Lighting Mood</h3>
      <div className="flex gap-2">
        {MOODS.map((mood) => {
          const Icon = mood.icon
          const isActive = currentMood === mood.id
          
          return (
            <button
              key={mood.id}
              onClick={() => onChange(mood.id)}
              disabled={disabled}
              className={`flex-1 flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-all ${
                isActive 
                  ? "bg-[var(--secondary)] border-[var(--muted-foreground)]/50" 
                  : "bg-background border-[var(--border-color)] hover:border-[var(--muted-foreground)]/30"
              } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <Icon className={`w-5 h-5 ${isActive ? mood.color : "text-[var(--muted-foreground)]"}`} />
              <span className={`text-[10px] font-medium ${isActive ? "text-foreground" : "text-[var(--muted-foreground)]"}`}>
                {mood.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
