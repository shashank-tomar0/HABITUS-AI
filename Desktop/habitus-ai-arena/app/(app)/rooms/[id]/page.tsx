"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { MousePointerClick, Layers, MessageSquare, Sparkles, Heart, X as XIcon, Send, Eye, Paintbrush, ShoppingCart, Loader2, Smartphone } from "lucide-react"
import { useStore, type Product } from "@/lib/store"
import { api, MOCK_PRODUCTS } from "@/lib/api"
import { AgentStatus } from "@/components/ui/agent-status"
import { RoomCanvas } from "@/components/ui/room-canvas"
import { RenderViewer } from "@/components/ui/render-viewer"

// ─── MAIN ROOM EDITOR ────────────────────────────────────
export default function RoomEditorPage() {
  const params = useParams()
  const roomId = params.id as string

  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const renderUrl = useStore((s) => s.renderUrl)
  const setRender = useStore((s) => s.setRender)
  const setOriginalRender = useStore((s) => s.setOriginalRender)
  const setPanorama = useStore((s) => s.setPanorama)
  const setSessionId = useStore((s) => s.setSessionId)
  const setAgentStatus = useStore((s) => s.setAgentStatus)
  const resetAgentStatuses = useStore((s) => s.resetAgentStatuses)
  const addToCart = useStore((s) => s.addToCart)

  const [showRender, setShowRender] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [selectedObj, setSelectedObj] = useState<string | null>(null)
  const [editCommand, setEditCommand] = useState("")
  const [editLoading, setEditLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS)

  const modes = [
    { key: "choices" as const, label: "Choices", icon: MousePointerClick },
    { key: "dragdrop" as const, label: "Drag & Drop", icon: Layers },
    { key: "chat" as const, label: "Chat", icon: MessageSquare },
  ]

  const handleGenerate = async () => {
    setGenerating(true)
    resetAgentStatuses()

    // Simulate agent pipeline
    const agents = ["vision", "style", "layout", "commerce"]
    for (let i = 0; i < agents.length; i++) {
      setAgentStatus(agents[i], "running")
      await new Promise((r) => setTimeout(r, 1000 + Math.random() * 1000))
      setAgentStatus(agents[i], "done")
    }

    try {
      const result = await api.rooms.recommend(roomId, { mode })
      setSessionId(result.session_id)
      setProducts(result.products)

      // Render
      const renderResult = await api.rooms.render(roomId, { session_id: result.session_id, layout_index: 0 })
      setRender(renderResult.render_url)
      setOriginalRender(renderResult.render_url)
      setPanorama(renderResult.panorama_url)
      setShowRender(true)
      toast.success(`Design generated in ${(renderResult.took_ms / 1000).toFixed(1)}s`)
    } catch {
      toast.error("Generation failed")
    } finally {
      setGenerating(false)
    }
  }

  const handleTap = async (x: number, y: number) => {
    try {
      const result = await api.sessions.segment("mock-session", {
        render_url: renderUrl!,
        tap_x: x,
        tap_y: y,
      })
      setSelectedObj(result.object_label)
      toast.info(`Selected: ${result.object_label}`)
    } catch {
      setSelectedObj("sofa")
      toast.info("Selected: sofa")
    }
  }

  const handleEdit = async () => {
    if (!editCommand || !selectedObj) return
    setEditLoading(true)
    try {
      const result = await api.sessions.edit("mock-session", {
        render_url: renderUrl!,
        mask_url: "",
        command: editCommand,
        operation: "replace",
      })
      setRender(result.edited_render_url)
      toast.success(`Edit applied in ${(result.took_ms / 1000).toFixed(1)}s`)
      setEditCommand("")
      setSelectedObj(null)
      setIsEditing(false)
    } catch {
      toast.error("Edit failed")
    } finally {
      setEditLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* ── LEFT SIDEBAR ────────────────────── */}
        <div className="w-full lg:w-64 shrink-0 space-y-4">
          {/* Mode tabs */}
          <div className="p-1 bg-[var(--card)] border border-[var(--border-color)] rounded-xl">
            {modes.map((m) => (
              <button
                key={m.key}
                onClick={() => { setMode(m.key); setShowRender(false) }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${mode === m.key ? "bg-foreground text-background font-medium" : "text-[var(--muted-foreground)] hover:text-foreground"
                  }`}
              >
                <m.icon className="w-4 h-4" />
                {m.label}
              </button>
            ))}
          </div>

          {/* Agent status */}
          <AgentStatus />

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="w-full py-3 bg-foreground text-background rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-foreground/90 transition-colors disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generating ? "Generating..." : "Generate Design"}
          </button>
        </div>

        {/* ── CENTER CONTENT ──────────────────── */}
        <div className="flex-1 min-w-0">
          {showRender && renderUrl ? (
            <div className="space-y-4">
              <RenderViewer renderUrl={renderUrl} onTap={handleTap} isEditing={isEditing} />

              {/* Action buttons */}
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${isEditing ? "bg-warning text-black" : "border border-[var(--border-color)] text-foreground hover:bg-[var(--secondary)]"
                    }`}
                >
                  <Paintbrush className="w-4 h-4" />
                  {isEditing ? "Exit Edit" : "Edit Object"}
                </button>
                <Link href={`/rooms/${roomId}/vr`} className="flex items-center gap-2 px-4 py-2 border border-[var(--border-color)] rounded-lg text-sm text-foreground hover:bg-[var(--secondary)]">
                  <Smartphone className="w-4 h-4" />View in VR
                </Link>
              </div>

              {/* Edit panel */}
              {selectedObj && isEditing && (
                <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
                  <p className="text-sm text-[var(--muted-foreground)] mb-2">
                    What would you like to do with the <span className="text-foreground font-medium">{selectedObj}</span>?
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={editCommand}
                      onChange={(e) => setEditCommand(e.target.value)}
                      placeholder="e.g. Make it blue, Remove it, Replace with wood"
                      className="flex-1 px-3 py-2 bg-background border border-[var(--border-color)] rounded-lg text-sm text-foreground placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                      onKeyDown={(e) => e.key === "Enter" && handleEdit()}
                    />
                    <button
                      onClick={handleEdit}
                      disabled={editLoading || !editCommand}
                      className="px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      {editLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Mode-specific content */
            <>
              {mode === "choices" && <ChoicesMode />}
              {mode === "dragdrop" && <DragDropMode roomId={roomId} />}
              {mode === "chat" && <ChatMode />}
            </>
          )}
        </div>

        {/* ── RIGHT PANEL: Products ───────────── */}
        <div className="w-full lg:w-72 shrink-0 space-y-3">
          <h3 className="text-sm font-medium text-[var(--muted-foreground)] uppercase tracking-wider">Matched Products</h3>
          <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
            {products.slice(0, 8).map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
                <div className="relative h-28 rounded-lg overflow-hidden mb-2">
                  <Image src={p.imageUrl} alt={p.name} fill className="object-cover" unoptimized />
                </div>
                <p className="text-sm font-medium text-foreground">{p.name}</p>
                <p className="text-xs text-[var(--muted-foreground)]">{p.description}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-foreground">₹{p.price.toLocaleString()}</span>
                  <button
                    onClick={() => { addToCart(p); toast.success("Added to cart") }}
                    className="flex items-center gap-1 px-2 py-1 bg-foreground text-background rounded text-xs font-medium hover:bg-foreground/90"
                  >
                    <ShoppingCart className="w-3 h-3" /> Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── CHOICES MODE ─────────────────────────────────────────
function ChoicesMode() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [swipeCount, setSwipeCount] = useState(0)

  const styles = [
    { name: "Modern Minimalist", desc: "Clean lines, neutral tones, functional beauty", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=75" },
    { name: "Cozy Scandinavian", desc: "Warm woods, soft textiles, hygge vibes", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=75" },
    { name: "Tranquil Bedroom", desc: "Restful colors, plush bedding, serene lighting", image: "https://images.unsplash.com/photo-1615529328331-f8917597711f?w=800&q=75" },
    { name: "Elegant Dining", desc: "Sophisticated table settings, ambient glow", image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=75" },
    { name: "Contemporary Space", desc: "Bold accents, mixed materials, curated art", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=800&q=75" },
  ]

  const handleSwipe = (accepted: boolean) => {
    setSwipeCount((c) => c + 1)
    if (swipeCount + 1 >= 5) {
      toast.success("Style profile updated!")
    }
    setCurrentIndex((i) => (i + 1) % styles.length)
  }

  const currentStyle = styles[currentIndex]

  return (
    <div className="flex flex-col items-center py-8">
      <p className="text-sm text-[var(--muted-foreground)] mb-6">Swipe right on styles you love, left on what you don&apos;t</p>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, x: 200 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md rounded-2xl overflow-hidden bg-[var(--card)] border border-[var(--border-color)]"
        >
          <div className="relative h-64">
            <Image src={currentStyle.image} alt={currentStyle.name} fill className="object-cover" unoptimized />
          </div>
          <div className="p-4">
            <h3 className="text-lg font-bold text-foreground">{currentStyle.name}</h3>
            <p className="text-sm text-[var(--muted-foreground)]">{currentStyle.desc}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex items-center gap-6">
        <button onClick={() => handleSwipe(false)} className="w-14 h-14 rounded-full border-2 border-danger flex items-center justify-center hover:bg-danger/10 transition-colors">
          <XIcon className="w-6 h-6 text-danger" />
        </button>
        <button onClick={() => handleSwipe(true)} className="w-14 h-14 rounded-full border-2 border-success flex items-center justify-center hover:bg-success/10 transition-colors">
          <Heart className="w-6 h-6 text-success" />
        </button>
      </div>

      <p className="mt-4 text-xs text-[var(--muted-foreground)]">{swipeCount}/5 styles reviewed</p>
    </div>
  )
}

// ─── DRAG & DROP MODE ─────────────────────────────────────
function DragDropMode({ roomId }: { roomId: string }) {
  const placedItems = useStore((s) => s.placedItems)
  const addPlacedItem = useStore((s) => s.addPlacedItem)
  const updatePlacedItem = useStore((s) => s.updatePlacedItem)

  const furnitureLibrary = MOCK_PRODUCTS.slice(0, 6)

  const floorPolygon = [
    { x: 20, y: 20 },
    { x: 500, y: 20 },
    { x: 500, y: 400 },
    { x: 20, y: 400 },
  ]

  return (
    <div className="space-y-4">
      {/* Furniture library */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {furnitureLibrary.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              addPlacedItem({
                id: `placed-${item.id}-${Date.now()}`,
                name: item.name,
                x: 100 + Math.random() * 200,
                y: 100 + Math.random() * 150,
                width: item.dimensions?.width || 100,
                depth: item.dimensions?.depth || 60,
                rotation: 0,
                imageUrl: item.imageUrl,
                price: item.price,
              })
              toast.info(`Added ${item.name} to canvas`)
            }}
            className="shrink-0 w-28 p-2 rounded-lg bg-[var(--card)] border border-[var(--border-color)] hover:border-[var(--muted-foreground)]/30 transition-colors"
          >
            <div className="relative h-16 rounded overflow-hidden mb-1">
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" unoptimized />
            </div>
            <p className="text-[10px] text-foreground truncate">{item.name}</p>
          </button>
        ))}
      </div>

      {/* Canvas */}
      <RoomCanvas
        floorPolygon={floorPolygon}
        placedItems={placedItems}
        onItemMove={(id, x, y) => updatePlacedItem(id, { x, y })}
        onItemSelect={(id) => toast.info(`Selected: ${placedItems.find((i) => i.id === id)?.name}`)}
      />

      <p className="text-xs text-[var(--muted-foreground)]">
        Click a product above to add it. Drag to move. Items snap to grid.
      </p>
    </div>
  )
}

// ─── CHAT MODE ────────────────────────────────────────────
function ChatMode() {
  const [messages, setMessages] = useState<{ role: "assistant" | "user"; content: string }[]>([
    {
      role: "assistant",
      content: "Hi! I'm your AI design assistant. I can see your room — tell me about your style preferences and I'll create the perfect design for you.",
    },
  ])
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return
    const userMsg = { role: "user" as const, content: input }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setInput("")
    setTyping(true)

    try {
      const result = await api.sessions.chat("current", {
        messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
      })
      setMessages((m) => [...m, { role: "assistant", content: result.response }])
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "I'd love to help! What style catches your eye — modern minimalist, cozy Scandinavian, or bold contemporary?" }])
    } finally {
      setTyping(false)
    }
  }

  return (
    <div className="flex flex-col h-[500px] bg-[var(--card)] border border-[var(--border-color)] rounded-xl">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${msg.role === "user" ? "bg-foreground text-background rounded-br-sm" : "bg-[var(--secondary)] text-foreground rounded-bl-sm"
              }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-[var(--secondary)] px-4 py-2.5 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-[var(--muted-foreground)] animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 rounded-full bg-[var(--muted-foreground)] animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 rounded-full bg-[var(--muted-foreground)] animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[var(--border-color)]">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your ideal room..."
            className="flex-1 px-3 py-2.5 bg-background border border-[var(--border-color)] rounded-lg text-sm text-foreground placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <button onClick={handleSend} disabled={typing} className="px-3 py-2.5 bg-foreground text-background rounded-lg hover:bg-foreground/90 disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
