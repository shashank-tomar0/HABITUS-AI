<p align="center">
  <h1 align="center">Habitus AI</h1>
  <p align="center"><strong>Your Home's Spatial Operating System</strong></p>
  <p align="center">
    AI-powered interior design that sees your room, learns your style, and shows you the result — before you buy.
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/LangGraph-Orchestration-4B0082" alt="LangGraph" />
  <img src="https://img.shields.io/badge/Groq-LLaMA_4_Scout-EF6C00?logo=meta" alt="Groq" />
  <img src="https://img.shields.io/badge/Replicate-SDXL_&_SAM2-2563EB" alt="Replicate" />
  <img src="https://img.shields.io/badge/Supabase-Auth_&_DB-3ECF8E?logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Three.js-3D_Viewer-000?logo=three.js" alt="Three.js" />
</p>

---

## What is Habitus AI?

Habitus AI is an **end-to-end AI-powered interior design platform** that turns a single room photo into a fully rendered, shoppable, 3D-walkable redesign — in under 30 seconds.

Unlike tools like RoomGPT (single-image-in, single-image-out) or IKEA Place (AR overlay only), Habitus AI is a **spatial operating system**: it _understands_ your room's geometry, _learns_ your taste, _generates_ photorealistic renders, and lets you **buy every item** you see — all from one unified pipeline.

### The Problem We Solve

| Pain Point | Stat | What Habitus Does |
|---|---|---|
| Online furniture returns | **30%** return rate | "See it in your room first" with AI renders |
| Designer consultation fees | **₹15,000+** per session | Free AI design assistant available 24/7 |
| Zero session memory | **100%** reset every time | Persistent spatial memory across sessions |

---

## Key Features

- **Room Scanning** — Upload a photo → AI detects objects, estimates dimensions, and maps the 3D geometry
- **3 Interaction Modes** — Choose your design interface:
  - **Choices** — Swipe-based style discovery (like a dating app for furniture)
  - **Drag & Drop** — 2D floor-plan editor with snap-to-grid and collision detection
  - **Chat** — Describe your vision in natural language
- **AI-Generated Renders** — Photorealistic room renders via Stable Diffusion XL
- **Object-Level Editing** — Tap any object in the render → SAM2 segments it → SDXL inpaints your edit
- **VR Walkthrough** — Three.js-powered immersive panorama viewer
- **Shoppable Everything** — Every item in the render is linked to a real product; add to cart and checkout
- **Retailer Dashboard** — GMV analytics, attribution tracking, and product catalog management
- **Persistent Sessions** — Supabase-backed spatial memory; your room and decisions persist across sessions

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 16)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │ Marketing│  │Dashboard │  │ Room     │  │ Retailer   │  │
│  │ Landing  │  │ (Rooms)  │  │ Designer │  │ Analytics  │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘  │
│       Zustand (State)  •  React Query  •  Framer Motion    │
│       Three.js / R3F (3D)  •  Konva (2D Canvas)            │
└──────────────────────┬──────────────────────────────────────┘
                       │  REST API
┌──────────────────────▼──────────────────────────────────────┐
│                 BACKEND (Python / FastAPI)                   │
│                                                             │
│  ┌─────────────────── LangGraph ───────────────────────┐    │
│  │                                                     │    │
│  │  ┌────────┐   ┌────────┐   ┌────────┐   ┌────────┐ │    │
│  │  │ Vision │──▶│ Style  │──▶│ Layout │──▶│Commerce│ │    │
│  │  │ Agent  │   │ Agent  │   │ Agent  │   │ Agent  │ │    │
│  │  └────────┘   └────────┘   └────────┘   └────────┘ │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐            │
│  │ Render │  │Segment │  │Inpaint │  │  Chat  │            │
│  │ Agent  │  │ Agent  │  │ Agent  │  │ Agent  │            │
│  └────────┘  └────────┘  └────────┘  └────────┘            │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   ┌─────────┐   ┌──────────┐   ┌──────────┐
   │  Groq   │   │Replicate │   │ Supabase │
   │ LLaMA 4 │   │SDXL/SAM2 │   │Auth + DB │
   └─────────┘   └──────────┘   └──────────┘
```

---

## AI Agent Pipeline

Habitus uses **8 specialized AI agents**, orchestrated via **LangGraph**:

| # | Agent | Model / Service | Role |
|---|---|---|---|
| 1 | **Vision** | Groq — LLaMA 4 Scout 17B | Analyzes room photos: detects objects, estimates dimensions, maps 3D geometry |
| 2 | **Style** | Groq — LLaMA 3.3 70B | Determines user's style cluster, color palette, and material preferences |
| 3 | **Layout** | Groq — LLaMA 3.3 70B | Generates 3 furniture placement layouts constrained to room dimensions |
| 4 | **Commerce** | Groq — LLaMA 3.3 70B | Semantic product search and relevance ranking against the catalog |
| 5 | **Render** | Replicate — SDXL | Generates photorealistic room renders from style + layout data |
| 6 | **Segment** | Replicate — SAM 2 | Click-to-segment any object in the render using point prompts |
| 7 | **Inpaint** | Replicate — SDXL | Removes, replaces, recolors, or repositions segmented objects |
| 8 | **Chat** | Groq — LLaMA 3.3 70B | Conversational design assistant with room context awareness |

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **Next.js 16** (App Router) | Framework with route groups, RSC, and streaming |
| **TypeScript** | Type safety across the entire frontend |
| **Tailwind CSS 4** | Utility-first styling with custom design tokens |
| **Zustand** (persisted) | Global state management for room sessions, cart, and agent statuses |
| **React Query** | Server state, caching, and request deduplication |
| **Framer Motion** | Page transitions, scroll animations, micro-interactions |
| **Three.js / React Three Fiber** | 3D VR walkthrough and panorama viewer |
| **Konva / React Konva** | 2D canvas for drag-and-drop furniture placement |
| **Spline** | Interactive 3D hero scene on the landing page |
| **Lucide React** | Icon system |
| **Recharts** | Analytics charts for the retailer dashboard |

### Backend
| Technology | Purpose |
|---|---|
| **Python / FastAPI** | High-performance async API server |
| **LangGraph** | Multi-agent orchestration (DAG-based agent pipeline) |
| **Groq SDK** | Ultra-fast LLM inference (LLaMA 4 Scout, LLaMA 3.3 70B) |
| **Replicate SDK** | Image generation (SDXL) and segmentation (SAM 2) |
| **Supabase (Python)** | Database persistence and auth token verification |
| **Pydantic** | Request/response validation |
| **Pillow** | Image processing utilities |

### Infrastructure
| Technology | Purpose |
|---|---|
| **Supabase** | Auth (email/password, OAuth), PostgreSQL database, RLS policies |
| **Razorpay** (planned) | Payment processing for in-render purchases |

---

## Project Structure

```
habitus-ai-arena/
├── app/                          # Next.js App Router
│   ├── (marketing)/              #   Landing page & public pages
│   ├── (auth)/                   #   Sign-in / Sign-up flows
│   ├── (app)/                    #   Authenticated app shell
│   │   ├── dashboard/            #     Room listing & management
│   │   ├── rooms/[id]/           #     Room designer (scan → recommend → render → edit)
│   │   ├── rooms/new/            #     New room creation
│   │   ├── cart/                 #     Shopping cart & checkout
│   │   ├── billing/              #     Billing & subscription management
│   │   └── settings/             #     User settings
│   ├── (admin)/                  #   Admin panel
│   ├── (retailer)/               #   Retailer dashboard & analytics
│   ├── layout.tsx                #   Root layout (Inter + Outfit fonts)
│   └── globals.css               #   Design tokens & global styles
├── components/
│   ├── ui/                       #   Reusable UI primitives (Card, Spotlight, etc.)
│   └── layout/                   #   Layout components (Sidebar, Navbar)
├── lib/
│   ├── api.ts                    #   Typed API client with mock fallback
│   ├── store.ts                  #   Zustand store (room, cart, agents)
│   ├── supabase.ts               #   Supabase client initialization
│   └── query.ts                  #   React Query configuration
├── backend/                      # Python FastAPI backend
│   ├── main.py                   #   FastAPI app entry point
│   ├── config.py                 #   Environment settings
│   ├── db.py                     #   Supabase database layer
│   ├── agents/                   #   AI agent modules
│   │   ├── vision.py             #     Room analysis (Groq Vision)
│   │   ├── style.py              #     Style profiling (Groq)
│   │   ├── layout.py             #     Furniture layout generation (Groq)
│   │   ├── commerce.py           #     Product search & ranking (Groq)
│   │   ├── render.py             #     Room rendering (Replicate SDXL)
│   │   ├── segment.py            #     Object segmentation (Replicate SAM 2)
│   │   ├── inpaint.py            #     Object editing (Replicate SDXL)
│   │   ├── chat.py               #     Design chatbot (Groq)
│   │   └── graph.py              #     LangGraph agent DAG
│   ├── routes/
│   │   ├── rooms.py              #     /api/v1/rooms/* endpoints
│   │   ├── sessions.py           #     /api/v1/sessions/* endpoints
│   │   ├── products.py           #     /api/v1/products/* endpoints
│   │   ├── purchases.py          #     /api/v1/purchases/* endpoints
│   │   └── analytics.py          #     /api/v1/retailer/analytics
│   ├── requirements.txt          #   Python dependencies
│   └── supabase_migration.sql    #   Database schema & seed data
└── package.json                  #   Node.js dependencies
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **Python** >= 3.10
- API keys for **Groq**, **Replicate**, and **Supabase**

### 1. Clone the Repository

```bash
git clone https://github.com/shashank-tomar0/KrishiSaathi-AI.git
cd habitus-ai-arena
```

### 2. Frontend Setup

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside the `backend/` directory:

```env
GROQ_API_KEY=your_groq_api_key
REPLICATE_API_TOKEN=your_replicate_api_token
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_service_role_key
```

### 4. Database Setup (Supabase)

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → **New Query**
3. Paste and run the contents of `backend/supabase_migration.sql`

This creates the `profiles`, `rooms`, `products`, and `purchases` tables with Row Level Security policies and seeds sample product data.

### 5. Run the Application

**Terminal 1 — Backend:**
```bash
python -m backend.main
# Runs on http://localhost:8000
```

**Terminal 2 — Frontend:**
```bash
npm run dev
# Runs on http://localhost:3000
```

> **Note:** The frontend includes a full mock data layer, so it works even without the backend running. When the backend is unreachable, the app gracefully falls back to in-memory mock data.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/rooms/scan` | Upload room image → Vision Agent analysis |
| `GET` | `/api/v1/rooms` | List all scanned rooms |
| `GET` | `/api/v1/rooms/:id` | Get room details |
| `POST` | `/api/v1/rooms/:id/recommend` | Run Style + Layout agents → layout recommendations |
| `POST` | `/api/v1/rooms/:id/render` | Generate SDXL photorealistic render |
| `POST` | `/api/v1/sessions/:id/segment` | SAM 2 object segmentation |
| `POST` | `/api/v1/sessions/:id/edit` | SDXL inpainting (remove/replace/recolor) |
| `POST` | `/api/v1/sessions/:id/chat` | Design chatbot conversation |
| `GET` | `/api/v1/products/search` | Semantic product search |
| `POST` | `/api/v1/purchases` | Create purchase order |
| `POST` | `/api/v1/purchases/confirm` | Confirm Razorpay payment |
| `GET` | `/api/v1/retailer/analytics` | Retailer GMV & attribution analytics |

---

## User Flow

```
   Photo Upload ──▶ Vision Agent ──▶ Room Analysis
                                         │
                    ┌────────────────────┤
                    ▼                    ▼
              Style Agent          Layout Agent
                    │                    │
                    └──────┬─────────────┘
                           ▼
                     Commerce Agent
                           │
                           ▼
                    Render Agent (SDXL)
                           │
                           ▼
              ┌────────────┴────────────┐
              ▼                         ▼
         VR Walkthrough          Tap-to-Edit
         (Three.js)              (SAM2 + SDXL)
              │                         │
              └────────────┬────────────┘
                           ▼
                    Add to Cart ──▶ Checkout
```

---

## Team — StepUp

| Member | Role |
|---|---|
| **Shashank Tomar** | Full-Stack Lead — Architecture, AI pipeline, frontend |

---

## License

This project is built for the **Habitus AI Arena** hackathon. All rights reserved.

---

<p align="center">
  <strong>Built with purpose. Designed with AI. Powered by India.</strong>
</p>
