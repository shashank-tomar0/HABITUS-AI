"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  Home,
  ShoppingCart,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useStore } from "@/lib/store"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/rooms/new", label: "New Room", icon: Home },
  { href: "/cart", label: "Cart", icon: ShoppingCart },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [user, setUser] = useState<{ email?: string; name?: string } | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const cartItems = useStore((s) => s.cartItems)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      if (u) {
        setUser({ email: u.email, name: u.user_metadata?.name || u.email?.split("@")[0] })
      } else {
        setUser({ email: "demo@habitus.ai", name: "Demo User" })
      }
    })
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = "/sign-in"
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-[var(--border-color)]">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
            <span className="text-black font-bold text-sm">H</span>
          </div>
          <span className="text-lg font-semibold text-foreground">Habitus AI</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors relative ${isActive
                  ? "bg-foreground text-background font-medium"
                  : "text-[var(--muted-foreground)] hover:text-foreground hover:bg-[var(--secondary)]"
                }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
              {item.label === "Cart" && cartItems.length > 0 && (
                <span className="absolute right-3 bg-success text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-[var(--border-color)]">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-[var(--secondary)] flex items-center justify-center text-sm font-medium text-foreground">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
            <p className="text-xs text-[var(--muted-foreground)] truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="p-1.5 hover:bg-[var(--secondary)] rounded transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4 text-[var(--muted-foreground)]" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-[var(--card)] border-r border-[var(--border-color)] h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-[var(--card)] border border-[var(--border-color)] rounded-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <>
          <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="md:hidden fixed left-0 top-0 bottom-0 w-64 z-40 bg-[var(--card)] border-r border-[var(--border-color)]">
            {sidebarContent}
          </aside>
        </>
      )}
    </>
  )
}
