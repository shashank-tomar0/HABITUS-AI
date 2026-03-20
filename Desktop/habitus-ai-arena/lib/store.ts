import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface PlacedItem {
  id: string
  name: string
  x: number
  y: number
  width: number
  depth: number
  rotation: number
  imageUrl: string
  price: number
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  imageUrl: string
  category: string
  dimensions?: { width: number; depth: number; height: number }
  buyUrl?: string
}

export interface EditAction {
  action: string
  timestamp: number
  renderUrl: string
}

type AgentStatus = "pending" | "running" | "done" | "error"

interface HabitusStore {
  // Room session
  roomId: string | null
  mode: "choices" | "dragdrop" | "chat"
  sessionId: string | null
  renderUrl: string | null
  originalRenderUrl: string | null
  panoramaUrl: string | null

  // Edit
  editHistory: EditAction[]
  placedItems: PlacedItem[]

  // Cart
  cartItems: Product[]

  // Agent status
  agentStatuses: Record<string, AgentStatus>

  // Actions
  setRoomId: (id: string | null) => void
  setMode: (mode: "choices" | "dragdrop" | "chat") => void
  setSessionId: (id: string | null) => void
  setRender: (url: string) => void
  setOriginalRender: (url: string) => void
  setPanorama: (url: string) => void
  addEdit: (action: EditAction) => void
  undoEdit: () => void
  setPlacedItems: (items: PlacedItem[]) => void
  addPlacedItem: (item: PlacedItem) => void
  removePlacedItem: (id: string) => void
  updatePlacedItem: (id: string, updates: Partial<PlacedItem>) => void
  addToCart: (product: Product) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  clearSession: () => void
  setAgentStatus: (agent: string, status: AgentStatus) => void
  resetAgentStatuses: () => void
}

const defaultAgentStatuses: Record<string, AgentStatus> = {
  vision: "pending",
  style: "pending",
  layout: "pending",
  commerce: "pending",
}

export const useStore = create<HabitusStore>()(
  persist(
    (set) => ({
      roomId: null,
      mode: "choices",
      sessionId: null,
      renderUrl: null,
      originalRenderUrl: null,
      panoramaUrl: null,
      editHistory: [],
      placedItems: [],
      cartItems: [],
      agentStatuses: { ...defaultAgentStatuses },

      setRoomId: (id) => set({ roomId: id }),
      setMode: (mode) => set({ mode }),
      setSessionId: (id) => set({ sessionId: id }),
      setRender: (url) => set({ renderUrl: url }),
      setOriginalRender: (url) => set({ originalRenderUrl: url }),
      setPanorama: (url) => set({ panoramaUrl: url }),

      addEdit: (action) =>
        set((s) => ({ editHistory: [...s.editHistory, action] })),
      undoEdit: () =>
        set((s) => ({
          editHistory: s.editHistory.slice(0, -1),
          renderUrl: s.editHistory.length > 1
            ? s.editHistory[s.editHistory.length - 2].renderUrl
            : s.originalRenderUrl,
        })),

      setPlacedItems: (items) => set({ placedItems: items }),
      addPlacedItem: (item) =>
        set((s) => ({ placedItems: [...s.placedItems, item] })),
      removePlacedItem: (id) =>
        set((s) => ({ placedItems: s.placedItems.filter((i) => i.id !== id) })),
      updatePlacedItem: (id, updates) =>
        set((s) => ({
          placedItems: s.placedItems.map((i) =>
            i.id === id ? { ...i, ...updates } : i
          ),
        })),

      addToCart: (product) =>
        set((s) => {
          if (s.cartItems.find((i) => i.id === product.id)) return s
          return { cartItems: [...s.cartItems, product] }
        }),
      removeFromCart: (id) =>
        set((s) => ({ cartItems: s.cartItems.filter((i) => i.id !== id) })),
      clearCart: () => set({ cartItems: [] }),

      clearSession: () =>
        set({
          sessionId: null,
          renderUrl: null,
          originalRenderUrl: null,
          panoramaUrl: null,
          editHistory: [],
          placedItems: [],
          agentStatuses: { ...defaultAgentStatuses },
        }),

      setAgentStatus: (agent, status) =>
        set((s) => ({
          agentStatuses: { ...s.agentStatuses, [agent]: status },
        })),
      resetAgentStatuses: () =>
        set({ agentStatuses: { ...defaultAgentStatuses } }),
    }),
    { name: "habitus-session" }
  )
)
