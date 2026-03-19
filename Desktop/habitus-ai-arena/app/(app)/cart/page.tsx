"use client"

import Image from "next/image"
import Link from "next/link"
import { useStore, type Product } from "@/lib/store"
import { toast } from "sonner"
import { Trash2, ShoppingBag, ArrowRight, Loader2 } from "lucide-react"
import { useState } from "react"

export default function CartPage() {
  const cartItems = useStore((s) => s.cartItems)
  const removeFromCart = useStore((s) => s.removeFromCart)
  const clearCart = useStore((s) => s.clearCart)
  const [checkingOut, setCheckingOut] = useState(false)

  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0)

  const handleCheckout = async () => {
    setCheckingOut(true)
    // Simulate checkout
    await new Promise((r) => setTimeout(r, 2000))
    toast.success("Order placed successfully!")
    clearCart()
    setCheckingOut(false)
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-24">
        <ShoppingBag className="w-16 h-16 text-[var(--muted-foreground)] mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-foreground">Your cart is empty</h1>
        <p className="text-[var(--muted-foreground)] mt-2">Add items from the room editor to get started</p>
        <Link href="/dashboard" className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium">
          Browse Designs <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-foreground">Your Cart</h1>
        <span className="text-sm bg-[var(--secondary)] px-2.5 py-1 rounded-full text-foreground">{cartItems.length} items</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {cartItems.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
              <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0">
                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" unoptimized />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground">{item.name}</h3>
                <p className="text-xs text-[var(--muted-foreground)]">{item.description}</p>
                <p className="mt-1 text-sm font-bold text-foreground">₹{item.price.toLocaleString()}</p>
              </div>
              <button onClick={() => { removeFromCart(item.id); toast.info("Removed from cart") }}
                className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors self-start">
                <Trash2 className="w-4 h-4 text-danger" />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border-color)] h-fit lg:sticky lg:top-8">
          <h3 className="font-semibold text-foreground mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[var(--muted-foreground)]"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
            <div className="flex justify-between text-[var(--muted-foreground)]"><span>Commission saved</span><span className="text-success">₹0</span></div>
            <div className="border-t border-[var(--border-color)] pt-2 mt-2 flex justify-between font-bold text-foreground text-base">
              <span>Total</span><span>₹{subtotal.toLocaleString()}</span>
            </div>
          </div>
          <button onClick={handleCheckout} disabled={checkingOut}
            className="mt-4 w-full py-3 bg-foreground text-background rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-foreground/90">
            {checkingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
            {checkingOut ? "Processing..." : "Proceed to Checkout"}
          </button>
        </div>
      </div>
    </div>
  )
}
