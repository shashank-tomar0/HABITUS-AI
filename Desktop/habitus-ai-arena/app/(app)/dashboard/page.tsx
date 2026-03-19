"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { LayoutDashboard, Plus, Zap, ShoppingBag } from "lucide-react"
import { api, MOCK_ROOMS } from "@/lib/api"
import { useStore } from "@/lib/store"

export default function DashboardPage() {
  const [rooms, setRooms] = useState(MOCK_ROOMS)
  const [userName, setUserName] = useState("Designer")
  const cartItems = useStore((s) => s.cartItems)

  useEffect(() => {
    api.rooms.list().then((data) => {
      if (data && Array.isArray(data) && data.length > 0) setRooms(data)
    })
  }, [])

  const stats = [
    { label: "Rooms Created", value: rooms.length, icon: LayoutDashboard },
    { label: "Renders Generated", value: 12, icon: Zap },
    { label: "Items in Cart", value: cartItems.length, icon: ShoppingBag },
  ]

  const now = new Date()
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening"

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">{greeting}, {userName}</h1>
        <p className="text-[var(--muted-foreground)] mt-1">
          {now.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="p-5 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--muted-foreground)]">{stat.label}</p>
              <stat.icon className="w-4 h-4 text-[var(--muted-foreground)]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link
          href="/rooms/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-foreground text-background rounded-lg font-medium hover:bg-foreground/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Room Scan
        </Link>
      </div>

      {/* Rooms grid */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Your Rooms</h2>
        {rooms.length === 0 ? (
          <div className="text-center py-16 bg-[var(--card)] rounded-2xl border border-[var(--border-color)]">
            <LayoutDashboard className="w-12 h-12 text-[var(--muted-foreground)] mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">No rooms yet</p>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">Upload your first room photo to get started</p>
            <Link href="/rooms/new" className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium">
              <Plus className="w-4 h-4" />Upload Room
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map((room) => (
              <Link
                key={room.id}
                href={`/rooms/${room.id}`}
                className="group rounded-xl bg-[var(--card)] border border-[var(--border-color)] overflow-hidden hover:border-[var(--muted-foreground)]/30 transition-all"
              >
                <div className="relative h-40 overflow-hidden">
                  <Image
                    src={room.thumbnail_url}
                    alt={room.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    unoptimized
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-foreground">{room.name}</h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                    <span>{room.session_count} sessions</span>
                    <span>{new Date(room.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
