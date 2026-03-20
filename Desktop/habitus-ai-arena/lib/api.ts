import { supabase } from "./supabase"
import type { Product, PlacedItem } from "./store"

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export class APIError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message)
    this.name = "APIError"
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const { data: { session } } = await supabase.auth.getSession()

    const headers: Record<string, string> = {
      ...((options.headers as Record<string, string>) || {}),
    }

    if (session?.access_token) {
      headers["Authorization"] = `Bearer ${session.access_token}`
    }

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json"
    }

    const res = await fetch(`${BASE}${path}`, {
      ...options,
      headers,
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: { code: "UNKNOWN", message: "Request failed" } }))
      throw new APIError(err.error?.code || "UNKNOWN", err.error?.message || "Request failed", res.status)
    }

    const json = await res.json()
    return json.data ?? json
  } catch (e) {
    if (e instanceof APIError) throw e
    // If backend is unreachable, return mock data
    console.warn(`API call to ${path} failed, using mock data:`, e)
    return getMockData<T>(path, options)
  }
}

// ──────────────────────────────────────────────────────────
// MOCK DATA (for development without backend)
// ──────────────────────────────────────────────────────────

const MOCK_ROOMS = [
  {
    id: "room-1",
    name: "Modern Living Room",
    width_cm: 420,
    depth_cm: 380,
    ceiling_cm: 270,
    thumbnail_url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=75",
    session_count: 5,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
    objects: [
      { label: "sofa", confidence: 0.95, bbox: [100, 200, 300, 150] },
      { label: "table", confidence: 0.89, bbox: [250, 300, 200, 100] },
      { label: "lamp", confidence: 0.82, bbox: [50, 100, 80, 160] },
    ],
  },
  {
    id: "room-2",
    name: "Cozy Bedroom",
    width_cm: 350,
    depth_cm: 400,
    ceiling_cm: 270,
    thumbnail_url: "https://images.unsplash.com/photo-1615529328331-f8917597711f?w=600&q=75",
    session_count: 3,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    objects: [],
  },
  {
    id: "room-3",
    name: "Dining Space",
    width_cm: 300,
    depth_cm: 350,
    ceiling_cm: 290,
    thumbnail_url: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&q=75",
    session_count: 1,
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    objects: [],
  },
]

const MOCK_PRODUCTS: Product[] = [
  // Sofas
  { id: "prod-1", name: "Velvet Sofa", description: "3-seater modern velvet sofa in charcoal grey", price: 24500, imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75", category: "sofa", dimensions: { width: 220, depth: 90, height: 85 }, buyUrl: "https://www.ikea.com/in/en/cat/sofas-fu003/" },
  { id: "prod-9", name: "L-Shape Sectional", description: "Spacious L-shape sectional sofa with chaise", price: 38900, imageUrl: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=400&q=75", category: "sofa", dimensions: { width: 280, depth: 180, height: 85 }, buyUrl: "https://www.pepperfry.com/category/l-shaped-sofas.html" },
  { id: "prod-10", name: "Loveseat", description: "Compact 2-seater loveseat in beige linen", price: 16500, imageUrl: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=400&q=75", category: "sofa", dimensions: { width: 150, depth: 85, height: 80 }, buyUrl: "https://www.urbanladder.com/two-seater-sofas" },
  // Tables
  { id: "prod-2", name: "Oak Coffee Table", description: "Solid oak coffee table with shelf", price: 8900, imageUrl: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=75", category: "table", dimensions: { width: 120, depth: 60, height: 45 }, buyUrl: "https://www.ikea.com/in/en/cat/coffee-tables-10382/" },
  { id: "prod-8", name: "Side Table", description: "Marble top side table with gold legs", price: 6100, imageUrl: "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=400&q=75", category: "table", dimensions: { width: 50, depth: 50, height: 55 }, buyUrl: "https://www.pepperfry.com/category/side-and-end-tables.html" },
  { id: "prod-11", name: "Dining Table", description: "6-seater walnut dining table", price: 22000, imageUrl: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400&q=75", category: "table", dimensions: { width: 180, depth: 90, height: 75 }, buyUrl: "https://www.ikea.com/in/en/cat/dining-tables-21825/" },
  { id: "prod-12", name: "Study Desk", description: "Minimalist oak study desk with drawers", price: 11500, imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400&q=75", category: "table", dimensions: { width: 120, depth: 60, height: 75 }, buyUrl: "https://www.urbanladder.com/study-tables" },
  // Chairs
  { id: "prod-4", name: "Accent Chair", description: "Mid-century accent chair in mustard", price: 12800, imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=75", category: "chair", dimensions: { width: 75, depth: 80, height: 85 }, buyUrl: "https://www.pepperfry.com/category/accent-chairs.html" },
  { id: "prod-13", name: "Dining Chair Set", description: "Set of 4 solid wood dining chairs", price: 15600, imageUrl: "https://images.unsplash.com/photo-1503602642458-232111445657?w=400&q=75", category: "chair", dimensions: { width: 45, depth: 50, height: 90 }, buyUrl: "https://www.ikea.com/in/en/cat/dining-chairs-25219/" },
  { id: "prod-14", name: "Office Chair", description: "Ergonomic mesh office chair", price: 9800, imageUrl: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=75", category: "chair", dimensions: { width: 65, depth: 65, height: 110 }, buyUrl: "https://www.urbanladder.com/office-chairs" },
  // Lighting
  { id: "prod-3", name: "Floor Lamp", description: "Minimalist arc floor lamp", price: 4200, imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&q=75", category: "lighting", dimensions: { width: 40, depth: 40, height: 180 }, buyUrl: "https://www.ikea.com/in/en/cat/floor-lamps-10731/" },
  { id: "prod-15", name: "Pendant Light", description: "Brass pendant light for dining area", price: 3800, imageUrl: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=400&q=75", category: "lighting", dimensions: { width: 35, depth: 35, height: 40 }, buyUrl: "https://www.pepperfry.com/category/pendant-lights.html" },
  { id: "prod-16", name: "Table Lamp", description: "Ceramic table lamp with linen shade", price: 2400, imageUrl: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=75", category: "lighting", dimensions: { width: 25, depth: 25, height: 50 }, buyUrl: "https://www.urbanladder.com/table-lamps" },
  // Storage
  { id: "prod-5", name: "Bookshelf", description: "Industrial open bookshelf in black metal", price: 7600, imageUrl: "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=400&q=75", category: "storage", dimensions: { width: 80, depth: 35, height: 200 }, buyUrl: "https://www.ikea.com/in/en/cat/bookcases-10382/" },
  { id: "prod-17", name: "Wardrobe", description: "2-door sliding wardrobe in walnut finish", price: 28000, imageUrl: "https://images.unsplash.com/photo-1558997519-83ea9252edf8?w=400&q=75", category: "storage", dimensions: { width: 180, depth: 60, height: 220 }, buyUrl: "https://www.pepperfry.com/category/wardrobes.html" },
  { id: "prod-18", name: "TV Console", description: "Low profile TV unit with drawers", price: 12400, imageUrl: "https://images.unsplash.com/photo-1615873968403-89e068629265?w=400&q=75", category: "storage", dimensions: { width: 160, depth: 40, height: 50 }, buyUrl: "https://www.urbanladder.com/tv-units" },
  // Beds
  { id: "prod-19", name: "King Bed Frame", description: "Upholstered king bed in light grey", price: 32000, imageUrl: "https://images.unsplash.com/photo-1615529328331-f8917597711f?w=400&q=75", category: "bed", dimensions: { width: 200, depth: 220, height: 120 }, buyUrl: "https://www.ikea.com/in/en/cat/beds-bm003/" },
  { id: "prod-20", name: "Nightstand", description: "Modern 2-drawer nightstand", price: 5200, imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&q=75", category: "table", dimensions: { width: 50, depth: 40, height: 55 }, buyUrl: "https://www.pepperfry.com/category/bedside-tables.html" },
  // Decor
  { id: "prod-6", name: "Area Rug", description: "Hand-woven geometric rug in ivory", price: 5400, imageUrl: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=400&q=75", category: "decor", dimensions: { width: 200, depth: 300, height: 2 }, buyUrl: "https://www.ikea.com/in/en/cat/rugs-10653/" },
  { id: "prod-7", name: "Wall Art Set", description: "Set of 3 abstract framed prints", price: 3200, imageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400&q=75", category: "decor", dimensions: { width: 45, depth: 3, height: 60 }, buyUrl: "https://www.pepperfry.com/category/wall-art.html" },
  { id: "prod-21", name: "Indoor Planter Set", description: "Set of 3 ceramic planters with stands", price: 2800, imageUrl: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&q=75", category: "decor", dimensions: { width: 30, depth: 30, height: 80 }, buyUrl: "https://www.urbanladder.com/planters" },
  { id: "prod-22", name: "Throw Pillows Set", description: "Set of 4 velvet cushion covers", price: 1800, imageUrl: "https://images.unsplash.com/photo-1584100936595-c0c25b598424?w=400&q=75", category: "decor", dimensions: { width: 45, depth: 45, height: 15 }, buyUrl: "https://www.ikea.com/in/en/cat/cushions-18769/" },
  { id: "prod-23", name: "Mirror", description: "Full-length arched mirror with gold frame", price: 6800, imageUrl: "https://images.unsplash.com/photo-1618220179428-22790b461013?w=400&q=75", category: "decor", dimensions: { width: 60, depth: 5, height: 170 }, buyUrl: "https://www.pepperfry.com/category/mirrors.html" },
  { id: "prod-24", name: "Curtains", description: "Blackout curtains in sage green", price: 3400, imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400&q=75", category: "decor", dimensions: { width: 140, depth: 1, height: 250 }, buyUrl: "https://www.urbanladder.com/curtains" },
  { id: "prod-25", name: "Scented Candle Set", description: "Luxury soy wax candle trio", price: 1200, imageUrl: "https://images.unsplash.com/photo-1602607718679-a6fe112dc49a?w=400&q=75", category: "decor", dimensions: { width: 10, depth: 10, height: 12 }, buyUrl: "https://www.ikea.com/in/en/cat/candles-10757/" },
]

function getMockData<T>(path: string, options: RequestInit = {}): T {
  const method = options.method?.toUpperCase() || "GET"

  // Room scan
  if (path.includes("/rooms/scan") && method === "POST") {
    return {
      room_id: "room-" + Date.now(),
      objects: MOCK_ROOMS[0].objects,
      depth_map_url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=75",
      floor_polygon: [{ x: 0, y: 0 }, { x: 420, y: 0 }, { x: 420, y: 380 }, { x: 0, y: 380 }],
      dimensions: { width_cm: 420, depth_cm: 380, ceiling_cm: 270 },
    } as T
  }

  // Room list
  if (path === "/api/v1/rooms" && method === "GET") {
    return MOCK_ROOMS as T
  }

  // Single room
  if (path.match(/\/api\/v1\/rooms\/[\w-]+$/) && method === "GET") {
    return MOCK_ROOMS[0] as T
  }

  // Recommend
  if (path.includes("/recommend") && method === "POST") {
    return {
      session_id: "session-" + Date.now(),
      layouts: [
        { items: MOCK_PRODUCTS.slice(0, 4).map((p, i) => ({ ...p, x: 50 + i * 100, y: 50 + i * 60, rotation: 0 })) },
        { items: MOCK_PRODUCTS.slice(2, 6).map((p, i) => ({ ...p, x: 80 + i * 80, y: 30 + i * 70, rotation: 0 })) },
        { items: MOCK_PRODUCTS.slice(4, 8).map((p, i) => ({ ...p, x: 30 + i * 110, y: 40 + i * 50, rotation: 0 })) },
      ],
      products: MOCK_PRODUCTS,
      style_cluster: "Modern Minimalist",
      rationale: "Based on your preference for clean lines and neutral tones, we recommend a minimalist layout with warm accents.",
    } as T
  }

  // Render
  if (path.includes("/render") && method === "POST") {
    return {
      render_url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=1200&q=80",
      panorama_url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=2400&q=80",
      took_ms: 8200,
    } as T
  }

  // Segment
  if (path.includes("/segment") && method === "POST") {
    return {
      mask_url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75",
      object_label: "sofa",
    } as T
  }

  // Edit
  if (path.includes("/edit") && method === "POST") {
    return {
      edited_render_url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80",
      took_ms: 9500,
    } as T
  }

  // Chat
  if (path.includes("/chat") && method === "POST") {
    return {
      response: "I'd love to help you design this space! What style are you drawn to — modern, Scandinavian, or something else entirely?",
      took_ms: 800,
    } as T
  }

  // Products search
  if (path.includes("/products/search")) {
    return { products: MOCK_PRODUCTS, took_ms: 450 } as T
  }

  // Purchase create
  if (path.includes("/purchases") && method === "POST" && !path.includes("confirm")) {
    return {
      order_id: "order-" + Date.now(),
      razorpay_order_id: "order_test_" + Date.now(),
      attribution_tokens: ["attr-1", "attr-2"],
      amount_inr: 45000,
    } as T
  }

  // Purchase confirm
  if (path.includes("/purchases/confirm")) {
    return { purchase_id: "purchase-" + Date.now(), status: "completed" } as T
  }

  // Score
  if (path.includes("/score") && method === "GET") {
    return {
      harmony: 88, spaceUtilization: 85, styleConsistency: 92, 
      colorBalance: 80, vastu: 70, feedback: "Great minimal design, but could use more natural light."
    } as T
  }

  // Mood
  if (path.includes("/mood") && method === "POST") {
    return {
      render_url: "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=1200&q=80",
      time_of_day: "evening",
      took_ms: 6500,
    } as T
  }

  // Analytics
  if (path.includes("/analytics")) {
    return {
      gmv_total: 842300,
      commission_total: 25269,
      conversion_rate: 34.2,
      top_products: MOCK_PRODUCTS.slice(0, 5),
      style_clusters: [
        { name: "Japandi", conversion: 42 },
        { name: "Minimalist", conversion: 38 },
        { name: "Scandinavian", conversion: 31 },
        { name: "Maximalist", conversion: 19 },
      ],
      daily_breakdown: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 86400000).toISOString().split("T")[0],
        gmv: Math.floor(15000 + Math.random() * 30000),
        sessions: Math.floor(30 + Math.random() * 70),
      })),
    } as T
  }

  return {} as T
}

// ──────────────────────────────────────────────────────────
// TYPED API CLIENT
// ──────────────────────────────────────────────────────────

export interface ScanResult {
  room_id: string
  objects: { label: string; confidence: number; bbox: number[] }[]
  depth_map_url: string
  floor_polygon: { x: number; y: number }[]
  dimensions: { width_cm: number; depth_cm: number; ceiling_cm: number }
}

export interface RecommendBody {
  mode: "choices" | "dragdrop" | "chat"
  chat_prompt?: string
  swipe_signals?: { image_url: string; accepted: boolean }[]
  layout_overrides?: PlacedItem[]
}

export interface RecommendResult {
  session_id: string
  layouts: { items: (Product & { x: number; y: number; rotation: number })[] }[]
  products: Product[]
  style_cluster: string
  rationale: string
}

export interface RenderBody {
  session_id: string
  layout_index: number
}

export interface RenderResult {
  render_url: string
  panorama_url: string
  took_ms: number
}

export interface SegmentBody {
  render_url: string
  tap_x: number
  tap_y: number
}

export interface SegmentResult {
  mask_url: string
  object_label: string
}

export interface EditBody {
  render_url: string
  mask_url: string
  command: string
  operation: "remove" | "replace" | "recolor" | "reposition"
}

export interface EditResult {
  edited_render_url: string
  took_ms: number
}

export interface ScoreResult {
  harmony: number;
  spaceUtilization: number;
  styleConsistency: number;
  colorBalance: number;
  vastu: number;
  feedback: string;
}

export interface MoodBody {
  session_id: string;
  time_of_day: string;
}

export interface MoodResult {
  render_url: string;
  time_of_day: string;
  took_ms: number;
}


export const api = {
  rooms: {
    scan: (image: File) => {
      const form = new FormData()
      form.append("image", image)
      return request<ScanResult>("/api/v1/rooms/scan", {
        method: "POST",
        body: form,
      })
    },
    list: () => request<typeof MOCK_ROOMS>("/api/v1/rooms"),
    get: (id: string) => request<(typeof MOCK_ROOMS)[0]>(`/api/v1/rooms/${id}`),
    recommend: (id: string, body: RecommendBody) =>
      request<RecommendResult>(`/api/v1/rooms/${id}/recommend`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    render: (id: string, body: RenderBody) =>
      request<RenderResult>(`/api/v1/rooms/${id}/render`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    score: (id: string, roomType: string = "living_room", style: string = "modern") =>
      request<ScoreResult>(`/api/v1/rooms/${id}/score?room_type=${roomType}&style=${style}`),
    mood: (id: string, body: MoodBody) =>
      request<MoodResult>(`/api/v1/rooms/${id}/mood`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    ar: (id: string, body: { image_url: string }) =>
      request<{ model_url: string }>(`/api/v1/rooms/${id}/ar`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  sessions: {
    segment: (id: string, body: SegmentBody) =>
      request<SegmentResult>(`/api/v1/sessions/${id}/segment`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    edit: (id: string, body: EditBody) =>
      request<EditResult>(`/api/v1/sessions/${id}/edit`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    chat: (id: string, body: { messages: { role: string; content: string }[]; room_context?: Record<string, unknown> }) =>
      request<{ response: string; took_ms: number }>(`/api/v1/sessions/${id}/chat`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  products: {
    search: (params: { room_id: string; budget_min?: number; budget_max?: number; category?: string }) =>
      request<{ products: Product[]; took_ms: number }>(`/api/v1/products/search?room_id=${params.room_id}`),
  },
  purchases: {
    create: (body: { product_ids: string[]; session_id: string }) =>
      request<{ order_id: string; razorpay_order_id: string; attribution_tokens: string[]; amount_inr: number }>("/api/v1/purchases", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    confirm: (body: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) =>
      request<{ purchase_id: string; status: string }>("/api/v1/purchases/confirm", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  analytics: {
    get: (params?: { from?: string; to?: string }) =>
      request<Record<string, unknown>>(`/api/v1/retailer/analytics${params?.from ? `?from=${params.from}&to=${params.to}` : ""}`),
  },
}

export { MOCK_PRODUCTS, MOCK_ROOMS }
