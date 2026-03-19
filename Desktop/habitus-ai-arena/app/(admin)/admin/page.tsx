"use client"

import { useState } from "react"
import { Users, Store, TrendingUp, Banknote, Search } from "lucide-react"

const mockUsers = [
  { name: "Aarav Sharma", email: "aarav@gmail.com", plan: "Pro", rooms: 8, sessions: 24, joined: "2026-01-15" },
  { name: "Priya Patel", email: "priya@gmail.com", plan: "Free", rooms: 3, sessions: 9, joined: "2026-02-01" },
  { name: "Rahul Kumar", email: "rahul@gmail.com", plan: "Pro", rooms: 12, sessions: 45, joined: "2025-12-10" },
  { name: "Sanya Singh", email: "sanya@gmail.com", plan: "Free", rooms: 1, sessions: 2, joined: "2026-03-01" },
  { name: "Vikram Joshi", email: "vikram@gmail.com", plan: "Pro", rooms: 6, sessions: 18, joined: "2026-01-20" },
  { name: "Anika Mehta", email: "anika@gmail.com", plan: "Retailer", rooms: 15, sessions: 67, joined: "2025-11-05" },
  { name: "Rohan Gupta", email: "rohan@gmail.com", plan: "Free", rooms: 2, sessions: 4, joined: "2026-02-28" },
  { name: "Diya Verma", email: "diya@gmail.com", plan: "Pro", rooms: 5, sessions: 14, joined: "2026-01-25" },
  { name: "Karan Reddy", email: "karan@gmail.com", plan: "Free", rooms: 4, sessions: 11, joined: "2026-02-14" },
  { name: "Neha Agarwal", email: "neha@gmail.com", plan: "Pro", rooms: 9, sessions: 31, joined: "2025-12-20" },
]

const mockRetailers = [
  { name: "Urban Living Co.", plan: "Retailer", gmv: 342000, commission: 10260, status: "Active" },
  { name: "Decor House India", plan: "Retailer", gmv: 287000, commission: 8610, status: "Active" },
  { name: "Furniture Hub", plan: "Retailer", gmv: 128000, commission: 3840, status: "Active" },
  { name: "Home Craft Studio", plan: "Retailer", gmv: 56000, commission: 1680, status: "Paused" },
  { name: "Modern Spaces", plan: "Retailer", gmv: 29300, commission: 879, status: "Active" },
]

export default function AdminDashboardPage() {
  const [userSearch, setUserSearch] = useState("")
  const [page, setPage] = useState(1)
  const perPage = 5

  const filteredUsers = mockUsers.filter(
    (u) => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())
  )
  const paginatedUsers = filteredUsers.slice((page - 1) * perPage, page * perPage)
  const totalPages = Math.ceil(filteredUsers.length / perPage)

  const platformStats = [
    { label: "Total Users", value: "2,847", icon: Users },
    { label: "Total Retailers", value: "12", icon: Store },
    { label: "Platform GMV", value: "₹1.2Cr", icon: TrendingUp },
    { label: "Commission Earned", value: "₹3.6L", icon: Banknote },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {platformStats.map((stat) => (
          <div key={stat.label} className="p-5 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[var(--muted-foreground)]">{stat.label}</span>
              <stat.icon className="w-4 h-4 text-[var(--muted-foreground)]" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Users</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
            <input value={userSearch} onChange={(e) => { setUserSearch(e.target.value); setPage(1) }}
              placeholder="Search users..."
              className="pl-9 pr-3 py-2 bg-[var(--card)] border border-[var(--border-color)] rounded-lg text-sm text-foreground placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] w-60" />
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-color)] overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-[var(--card)]"><th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">Name</th><th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">Email</th><th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">Plan</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">Rooms</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">Sessions</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">Joined</th></tr></thead>
            <tbody>
              {paginatedUsers.map((u) => (
                <tr key={u.email} className="border-t border-[var(--border-color)]">
                  <td className="px-4 py-3 text-foreground font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">{u.email}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${u.plan === "Pro" ? "bg-foreground text-background" : u.plan === "Retailer" ? "bg-warning/20 text-warning" : "bg-[var(--secondary)] text-foreground"}`}>{u.plan}</span></td>
                  <td className="px-4 py-3 text-right text-foreground">{u.rooms}</td>
                  <td className="px-4 py-3 text-right text-foreground">{u.sessions}</td>
                  <td className="px-4 py-3 text-right text-[var(--muted-foreground)]">{u.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 bg-[var(--card)] border-t border-[var(--border-color)]">
              <span className="text-xs text-[var(--muted-foreground)]">Page {page} of {totalPages}</span>
              <div className="flex gap-1">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 border border-[var(--border-color)] rounded text-xs text-foreground disabled:opacity-30">Prev</button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 border border-[var(--border-color)] rounded text-xs text-foreground disabled:opacity-30">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Retailers table */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Retailers</h2>
        <div className="rounded-xl border border-[var(--border-color)] overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-[var(--card)]"><th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">Name</th><th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">Plan</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">GMV</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">Commission</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">Status</th></tr></thead>
            <tbody>
              {mockRetailers.map((r) => (
                <tr key={r.name} className="border-t border-[var(--border-color)]">
                  <td className="px-4 py-3 text-foreground font-medium">{r.name}</td>
                  <td className="px-4 py-3"><span className="text-xs bg-warning/20 text-warning px-2 py-0.5 rounded-full">{r.plan}</span></td>
                  <td className="px-4 py-3 text-right text-foreground">₹{r.gmv.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-foreground">₹{r.commission.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right"><span className={`text-xs px-2 py-0.5 rounded-full ${r.status === "Active" ? "bg-success/20 text-success" : "bg-[var(--muted)] text-[var(--muted-foreground)]"}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
