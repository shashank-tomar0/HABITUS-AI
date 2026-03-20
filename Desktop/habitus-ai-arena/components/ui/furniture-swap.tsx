"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, ExternalLink, ShoppingCart, Repeat } from "lucide-react"
import type { Product } from "@/lib/store"

interface FurnitureSwapProps {
  selectedCategory: string
  allProducts: Product[]
  currentProduct?: Product
  onSwap: (product: Product) => void
  onAddToCart: (product: Product) => void
}

export function FurnitureSwap({
  selectedCategory,
  allProducts,
  currentProduct,
  onSwap,
  onAddToCart,
}: FurnitureSwapProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const alternatives = useMemo(() => {
    return allProducts
      .filter((p) => p.category === selectedCategory && p.id !== currentProduct?.id)
      .slice(0, 6)
  }, [allProducts, selectedCategory, currentProduct])

  if (alternatives.length === 0) return null

  const visibleCount = 3
  const canPrev = currentIndex > 0
  const canNext = currentIndex + visibleCount < alternatives.length

  return (
    <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Repeat className="w-4 h-4 text-[var(--muted-foreground)]" />
          <h3 className="text-sm font-medium text-foreground">
            Swap Alternatives
            <span className="ml-1 text-[var(--muted-foreground)] capitalize">({selectedCategory})</span>
          </h3>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={!canPrev}
            className="p-1 rounded hover:bg-[var(--secondary)] disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4 text-foreground" />
          </button>
          <button
            onClick={() => setCurrentIndex(currentIndex + 1)}
            disabled={!canNext}
            className="p-1 rounded hover:bg-[var(--secondary)] disabled:opacity-30"
          >
            <ChevronRight className="w-4 h-4 text-foreground" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {alternatives.slice(currentIndex, currentIndex + visibleCount).map((product) => (
          <div
            key={product.id}
            className="rounded-lg bg-background border border-[var(--border-color)] overflow-hidden hover:border-[var(--muted-foreground)]/40 transition-colors"
          >
            <div className="relative h-20">
              <Image src={product.imageUrl} alt={product.name} fill className="object-cover" unoptimized />
            </div>
            <div className="p-2">
              <p className="text-[10px] font-medium text-foreground truncate">{product.name}</p>
              <p className="text-[10px] font-bold text-foreground mt-0.5">₹{product.price.toLocaleString()}</p>
              <div className="mt-1.5 flex gap-1">
                <button
                  onClick={() => onSwap(product)}
                  className="flex-1 text-[9px] py-1 bg-foreground text-background rounded font-medium hover:bg-foreground/90"
                >
                  Swap
                </button>
                {product.buyUrl && (
                  <a
                    href={product.buyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 border border-[var(--border-color)] rounded hover:bg-[var(--secondary)]"
                  >
                    <ExternalLink className="w-3 h-3 text-foreground" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
