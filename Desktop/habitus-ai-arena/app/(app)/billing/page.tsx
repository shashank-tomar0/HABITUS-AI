"use client"

import { useState } from "react"
import { Check, CreditCard, FileText, Zap } from "lucide-react"
import { toast } from "sonner"

export default function BillingPage() {
  const [currentPlan] = useState("free")

  const plans = [
    { id: "free", name: "Free", price: "₹0", period: "forever", features: ["3 room scans", "5 renders/month", "Choices mode", "Basic editing"] },
    { id: "pro", name: "Pro", price: "₹999", period: "/month", features: ["Unlimited scans", "50 renders/month", "All 3 modes", "VR walkthrough", "Priority rendering", "Edit history"] },
    { id: "retailer", name: "Retailer", price: "₹4,999", period: "/month", features: ["Everything in Pro", "GMV analytics", "Product catalog API", "White-label SDK", "Attribution tracking", "Dedicated support"] },
  ]

  const invoices = [
    { id: 1, date: "2026-03-01", desc: "Pro Plan — March", amount: 999, status: "Paid" },
    { id: 2, date: "2026-02-01", desc: "Pro Plan — February", amount: 999, status: "Paid" },
    { id: 3, date: "2026-01-01", desc: "Pro Plan — January", amount: 999, status: "Paid" },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-foreground">Billing</h1>

      {/* Current plan */}
      <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[var(--muted-foreground)]">Current Plan</p>
            <p className="text-xl font-bold text-foreground mt-1 capitalize">{currentPlan}</p>
          </div>
          <CreditCard className="w-8 h-8 text-[var(--muted-foreground)]" />
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-[var(--muted-foreground)]">Renders used</span>
            <span className="text-foreground">3 / 10</span>
          </div>
          <div className="w-full h-2 bg-[var(--secondary)] rounded-full">
            <div className="h-full w-[30%] bg-foreground rounded-full" />
          </div>
        </div>
      </div>

      {/* Plan cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className={`p-6 rounded-xl border ${plan.id === "pro" ? "border-foreground bg-[var(--card)]" : "border-[var(--border-color)] bg-[var(--card)]"}`}>
            {plan.id === currentPlan && <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">Current Plan</span>}
            {plan.id === "pro" && plan.id !== currentPlan && <span className="text-xs bg-foreground text-background px-2 py-0.5 rounded-full">Most Popular</span>}
            <h3 className="text-lg font-bold text-foreground mt-2">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-bold text-foreground">{plan.price}</span>
              <span className="text-sm text-[var(--muted-foreground)]">{plan.period}</span>
            </div>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                  <Check className="w-3.5 h-3.5 text-success shrink-0" />{f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => toast.info(`${plan.id === currentPlan ? "Already on" : "Upgrading to"} ${plan.name}`)}
              className={`mt-4 w-full py-2 rounded-lg text-sm font-medium transition-colors ${plan.id === currentPlan ? "border border-[var(--border-color)] text-[var(--muted-foreground)]" : "bg-foreground text-background hover:bg-foreground/90"
                }`}
            >
              {plan.id === currentPlan ? "Current Plan" : "Upgrade"}
            </button>
          </div>
        ))}
      </div>

      {/* Invoice history */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2"><FileText className="w-5 h-5" /> Invoice History</h2>
        <div className="rounded-xl border border-[var(--border-color)] overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-[var(--card)]"><th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">Date</th><th className="text-left px-4 py-3 text-[var(--muted-foreground)] font-medium">Description</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">Amount</th><th className="text-right px-4 py-3 text-[var(--muted-foreground)] font-medium">Status</th></tr></thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-[var(--border-color)]">
                  <td className="px-4 py-3 text-foreground">{inv.date}</td>
                  <td className="px-4 py-3 text-foreground">{inv.desc}</td>
                  <td className="px-4 py-3 text-right text-foreground">₹{inv.amount}</td>
                  <td className="px-4 py-3 text-right"><span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
