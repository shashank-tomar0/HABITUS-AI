"use client"

import { useStore } from "@/lib/store"

const AGENTS = [
  { id: "vision", label: "Vision Agent", desc: "Analysing room geometry" },
  { id: "style", label: "Style Agent", desc: "Computing style vector" },
  { id: "layout", label: "Layout Agent", desc: "Optimising placements" },
  { id: "commerce", label: "Commerce Agent", desc: "Searching catalog" },
]

interface AgentStatusProps {
  statuses?: Record<string, "pending" | "running" | "done" | "error">
}

export function AgentStatus({ statuses: statusesProp }: AgentStatusProps) {
  const storeStatuses = useStore((s) => s.agentStatuses)
  const statuses = statusesProp ?? storeStatuses

  return (
    <div className="space-y-2 p-4 rounded-lg border border-[var(--border-color)] bg-[var(--card)]">
      <p className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
        Agent Pipeline
      </p>
      {AGENTS.map((agent) => (
        <div key={agent.id} className="flex items-center gap-3">
          <StatusDot status={statuses[agent.id] ?? "pending"} />
          <div>
            <p className="text-sm font-medium text-foreground">{agent.label}</p>
            <p className="text-xs text-subtle">{agent.desc}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-[var(--muted)]",
    running: "bg-warning animate-pulse",
    done: "bg-success",
    error: "bg-danger",
  }
  return (
    <div
      className={`w-2.5 h-2.5 rounded-full shrink-0 ${colors[status] ?? colors.pending}`}
    />
  )
}
