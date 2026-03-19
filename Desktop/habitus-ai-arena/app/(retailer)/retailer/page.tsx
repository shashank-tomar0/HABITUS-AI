"use client"

import { useState, useEffect } from "react"
import { TrendingUp, ShoppingBag, BarChart, Users } from "lucide-react"
import dynamic from "next/dynamic"

const LineChart = dynamic(() => import("recharts").then((m) => m.LineChart), { ssr: false })
const BarChartComp = dynamic(() => import("recharts").then((m) => m.BarChart), { ssr: false })
const Line = dynamic(() => import("recharts").then((m) => m.Line), { ssr: false })
const Bar = dynamic(() => import("recharts").then((m) => m.Bar), { ssr: false })
const XAxis = dynamic(() => import("recharts").then((m) => m.XAxis), { ssr: false })
const YAxis = dynamic(() => import("recharts").then((m) => m.YAxis), { ssr: false })
const Tooltip = dynamic(() => import("recharts").then((m) => m.Tooltip), { ssr: false })
const ResponsiveContainer = dynamic(() => import("recharts").then((m) => m.ResponsiveContainer), { ssr: false })

// Mock data
const dailyGMV = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
  gmv: Math.floor(15000 + Math.random() * 30000),
}))

const styleClusters = [
  { name: "Japandi", conversion: 42 },
  { name: "Minimalist", conversion: 38 },
  { name: "Scandinavian", conversion: 31 },
  { name: "Maximalist", conversion: 19 },
]

const topProducts = [
  { name: "Velvet Sofa", sessions: 342, conversions: 89, revenue: 2178500, rate: "26%" },
  { name: "Oak Coffee Table", sessions: 287, conversions: 76, revenue: 676400, rate: "26%" },
  { name: "Floor Lamp", sessions: 256, conversions: 98, revenue: 411600, rate: "38%" },
  { name: "Accent Chair", sessions: 201, conversions: 54, revenue: 691200, rate: "27%" },
  { name: "Area Rug", sessions: 189, conversions: 67, revenue: 361800, rate: "35%" },
]

const liveFeed = [
  { id: 1, text: "Velvet Sofa purchased via Chat Mode", amount: 24500, time: "2 min ago" },
  { id: 2, text: "Floor Lamp added from Choices Mode", amount: 4200, time: "5 min ago" },
  { id: 3, text: "Accent Chair purchased via Drag & Drop", amount: 12800, time: "8 min ago" },
  { id: 4, text: "Area Rug purchased via Chat Mode", amount: 5400, time: "12 min ago" },
  { id: 5, text: "Bookshelf purchased via Choices Mode", amount: 7600, time: "15 min ago" },
  { id: 6, text: "Side Table added from Chat Mode", amount: 6100, time: "18 min ago" },
  { id: 7, text: "Wall Art Set purchased via Choices Mode", amount: 3200, time: "22 min ago" },
  { id: 8, text: "Coffee Table purchased via Drag & Drop", amount: 8900, time: "25 min ago" },
]

export default function RetailerDashboardPage() {
  const [feed, setFeed] = useState(liveFeed)

  // Simulate live feed updates
  useEffect(() => {
    const interval = setInterval(() => {
      setFeed((prev) => {
        const newItem = {
          id: Date.now(),
          text: `${topProducts[Math.floor(Math.random() * topProducts.length)].name} purchased via ${["Choices", "Chat", "Drag & Drop"][Math.floor(Math.random() * 3)]} Mode`,
          amount: Math.floor(3000 + Math.random() * 22000),
          time: "just now",
        }
        return [newItem, ...prev.slice(0, 9)]
      })
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const stats = [
    { label: "AI-Attributed GMV", value: "₹8,42,300", change: "+23%", icon: TrendingUp },
    { label: "Conversion Rate", value: "34.2%", change: "+8%", icon: BarChart },
    { label: "Return Rate Reduction", value: "41%", change: "↓ from 30%", icon: ShoppingBag },
    { label: "Active Sessions", value: "1,247", change: "today", icon: Users },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Retailer Analytics</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[var(--muted-foreground)]">{stat.label}</span>
              <stat.icon className="w-4 h-4 text-[var(--muted-foreground)]" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <span className="text-xs text-success">{stat.change}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* GMV Chart */}
        <div className="lg:col-span-2 p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
          <h3 className="text-sm font-medium text-foreground mb-4">Daily GMV (30 days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyGMV}>
                <XAxis dataKey="date" stroke="#888" fontSize={10} tickLine={false} />
                <YAxis stroke="#888" fontSize={10} tickLine={false} tickFormatter={(v: any) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "#111", border: "1px solid #222", borderRadius: "8px", color: "#fff" }} formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, "GMV"]} />
                <Line type="monotone" dataKey="gmv" stroke="#fff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live feed */}
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
          <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> Attribution Feed
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {feed.map((item) => (
              <div key={item.id} className="text-xs border-b border-[var(--border-color)] pb-2">
                <p className="text-foreground">{item.text}</p>
                <div className="flex justify-between mt-1 text-[var(--muted-foreground)]">
                  <span>₹{item.amount.toLocaleString()}</span>
                  <span>{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Style cluster chart */}
      <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
        <h3 className="text-sm font-medium text-foreground mb-4">Conversion by Style Cluster</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChartComp data={styleClusters}>
              <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} />
              <YAxis stroke="#888" fontSize={10} tickLine={false} tickFormatter={(v: any) => `${v}%`} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #222", borderRadius: "8px", color: "#fff" }} formatter={(value: any) => [`${value}%`, "Conversion"]} />
              <Bar dataKey="conversion" fill="#fff" radius={[4, 4, 0, 0]} />
            </BarChartComp>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top products table */}
      <div className="rounded-xl border border-[var(--border-color)] overflow-hidden">
        <div className="p-4 bg-[var(--card)]"><h3 className="text-sm font-medium text-foreground">Top Products</h3></div>
        <table className="w-full text-sm">
          <thead><tr className="bg-[var(--card)] border-t border-[var(--border-color)]"><th className="text-left px-4 py-2 text-[var(--muted-foreground)] font-medium">Product</th><th className="text-right px-4 py-2 text-[var(--muted-foreground)] font-medium">Sessions</th><th className="text-right px-4 py-2 text-[var(--muted-foreground)] font-medium">Conversions</th><th className="text-right px-4 py-2 text-[var(--muted-foreground)] font-medium">Revenue</th><th className="text-right px-4 py-2 text-[var(--muted-foreground)] font-medium">Rate</th></tr></thead>
          <tbody>
            {topProducts.map((p) => (
              <tr key={p.name} className="border-t border-[var(--border-color)]">
                <td className="px-4 py-3 text-foreground">{p.name}</td>
                <td className="px-4 py-3 text-right text-foreground">{p.sessions}</td>
                <td className="px-4 py-3 text-right text-foreground">{p.conversions}</td>
                <td className="px-4 py-3 text-right text-foreground">₹{p.revenue.toLocaleString()}</td>
                <td className="px-4 py-3 text-right text-success">{p.rate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
