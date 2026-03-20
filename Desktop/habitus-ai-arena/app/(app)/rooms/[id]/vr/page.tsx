"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useStore } from "@/lib/store"
import { api } from "@/lib/api"
import { toast } from "sonner"
import { ArrowLeft, RotateCcw, ZoomIn, ZoomOut, Maximize2, Paintbrush, Send, Loader2 } from "lucide-react"

export default function VRViewerPage() {
  const params = useParams()
  const router = useRouter()
  const roomId = params.id as string
  const panoramaUrl = useStore((s) => s.panoramaUrl)
  const renderUrl = useStore((s) => s.renderUrl)
  const sessionId = useStore((s) => s.sessionId)
  const setRender = useStore((s) => s.setRender)
  const setPanorama = useStore((s) => s.setPanorama)
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<unknown>(null)
  const sceneRef = useRef<unknown>(null)
  const cameraRef = useRef<unknown>(null)
  const sphereMeshRef = useRef<unknown>(null)
  const animFrameRef = useRef<number>(0)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [selectedObj, setSelectedObj] = useState<string | null>(null)
  const [editCommand, setEditCommand] = useState("")
  const [editLoading, setEditLoading] = useState(false)

  const imageUrl = panoramaUrl || renderUrl || "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=2400&q=80"

  // Reload texture helper
  const reloadTexture = (url: string) => {
    if (!sphereMeshRef.current) return
    import("three").then((THREE) => {
      const textureLoader = new THREE.TextureLoader()
      textureLoader.crossOrigin = "anonymous"
      textureLoader.load(url, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        const mesh = sphereMeshRef.current as any
        if (mesh.material.map) mesh.material.map.dispose()
        mesh.material.map = texture
        mesh.material.needsUpdate = true
      })
    })
  }

  const handleVRTap = async (x: number, y: number) => {
    if (!isEditing) return
    try {
      const result = await api.sessions.segment(sessionId || "current", {
        render_url: imageUrl,
        tap_x: x,
        tap_y: y,
      })
      setSelectedObj(result.object_label)
      toast.info(`Selected: ${result.object_label}`)
    } catch {
      setSelectedObj("furniture")
      toast.info("Selected: furniture")
    }
  }

  const handleVREdit = async () => {
    if (!editCommand || !selectedObj) return
    setEditLoading(true)
    try {
      const result = await api.sessions.edit(sessionId || "current", {
        render_url: imageUrl,
        mask_url: "",
        command: editCommand,
        operation: "replace",
      })
      // Update the panorama with the edited render
      setPanorama(result.edited_render_url)
      setRender(result.edited_render_url)
      reloadTexture(result.edited_render_url)
      toast.success("Edit applied!")
      setEditCommand("")
      setSelectedObj(null)
    } catch {
      toast.error("Edit failed")
    } finally {
      setEditLoading(false)
    }
  }

  useEffect(() => {
    if (!containerRef.current) return

    let cleanup = false

    const initThree = async () => {
      try {
        const THREE = await import("three")

        const container = containerRef.current
        if (!container || cleanup) return

        // Scene
        const scene = new THREE.Scene()
        sceneRef.current = scene

        // Camera
        const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000)
        camera.position.set(0, 0, 0.1)
        cameraRef.current = camera

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true })
        renderer.setSize(container.clientWidth, container.clientHeight)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        container.appendChild(renderer.domElement)
        rendererRef.current = renderer

        // Sphere geometry for panorama
        const geometry = new THREE.SphereGeometry(500, 60, 40)
        geometry.scale(-1, 1, 1) // Invert so texture appears inside

        // Load texture
        const textureLoader = new THREE.TextureLoader()
        textureLoader.crossOrigin = "anonymous"

        textureLoader.load(
          imageUrl,
          (texture) => {
            if (cleanup) return
            texture.colorSpace = THREE.SRGBColorSpace
            const material = new THREE.MeshBasicMaterial({ map: texture })
            const sphere = new THREE.Mesh(geometry, material)
            scene.add(sphere)
            sphereMeshRef.current = sphere
            setIsLoading(false)
          },
          undefined,
          () => {
            if (cleanup) return
            // Fallback: create gradient sphere
            const material = new THREE.MeshBasicMaterial({
              color: new THREE.Color(0x1a1a2e),
              wireframe: true,
              transparent: true,
              opacity: 0.3,
            })
            const sphere = new THREE.Mesh(geometry, material)
            scene.add(sphere)
            sphereMeshRef.current = sphere
            setIsLoading(false)
            setError("Image loading failed. Showing wireframe preview.")
          }
        )

        // Mouse controls
        let isDown = false
        let lon = 0, lat = 0
        let startX = 0, startY = 0
        let startLon = 0, startLat = 0

        const onPointerDown = (e: PointerEvent) => {
          isDown = true
          startX = e.clientX
          startY = e.clientY
          startLon = lon
          startLat = lat
        }

        const onPointerMove = (e: PointerEvent) => {
          if (!isDown) return
          lon = (startX - e.clientX) * 0.15 + startLon
          lat = (e.clientY - startY) * 0.15 + startLat
          lat = Math.max(-85, Math.min(85, lat))
        }

        const onPointerUp = (e: PointerEvent) => {
          // If pointer didn't move much, treat as a tap (for editing)
          const dx = Math.abs(e.clientX - startX)
          const dy = Math.abs(e.clientY - startY)
          if (dx < 5 && dy < 5 && container) {
            const rect = container.getBoundingClientRect()
            const nx = (e.clientX - rect.left) / rect.width
            const ny = (e.clientY - rect.top) / rect.height
            handleVRTap(nx, ny)
          }
          isDown = false
        }

        const onWheel = (e: WheelEvent) => {
          e.preventDefault()
          const fov = camera.fov + e.deltaY * 0.05
          camera.fov = Math.max(30, Math.min(120, fov))
          camera.updateProjectionMatrix()
        }

        container.addEventListener("pointerdown", onPointerDown)
        container.addEventListener("pointermove", onPointerMove)
        container.addEventListener("pointerup", onPointerUp)
        container.addEventListener("wheel", onWheel, { passive: false })

        // Animate
        const animate = () => {
          if (cleanup) return
          animFrameRef.current = requestAnimationFrame(animate)

          const phi = THREE.MathUtils.degToRad(90 - lat)
          const theta = THREE.MathUtils.degToRad(lon)
          const target = new THREE.Vector3(
            500 * Math.sin(phi) * Math.cos(theta),
            500 * Math.cos(phi),
            500 * Math.sin(phi) * Math.sin(theta)
          )
          camera.lookAt(target)
          renderer.render(scene, camera)
        }
        animate()

        // Resize handler
        const onResize = () => {
          if (!container || cleanup) return
          camera.aspect = container.clientWidth / container.clientHeight
          camera.updateProjectionMatrix()
          renderer.setSize(container.clientWidth, container.clientHeight)
        }
        window.addEventListener("resize", onResize)

        return () => {
          window.removeEventListener("resize", onResize)
          container.removeEventListener("pointerdown", onPointerDown)
          container.removeEventListener("pointermove", onPointerMove)
          container.removeEventListener("pointerup", onPointerUp)
          container.removeEventListener("wheel", onWheel)
        }
      } catch (err) {
        console.error("Three.js init error:", err)
        setError("Failed to initialize 3D viewer")
        setIsLoading(false)
      }
    }

    initThree()

    return () => {
      cleanup = true
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (rendererRef.current) {
        const r = rendererRef.current as { dispose: () => void; domElement: HTMLElement }
        r.dispose()
        r.domElement.remove()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl])

  const resetView = () => {
    if (cameraRef.current) {
      const cam = cameraRef.current as { fov: number; updateProjectionMatrix: () => void }
      cam.fov = 75
      cam.updateProjectionMatrix()
    }
  }

  const zoomIn = () => {
    if (cameraRef.current) {
      const cam = cameraRef.current as { fov: number; updateProjectionMatrix: () => void }
      cam.fov = Math.max(30, cam.fov - 10)
      cam.updateProjectionMatrix()
    }
  }

  const zoomOut = () => {
    if (cameraRef.current) {
      const cam = cameraRef.current as { fov: number; updateProjectionMatrix: () => void }
      cam.fov = Math.min(120, cam.fov + 10)
      cam.updateProjectionMatrix()
    }
  }

  const toggleFullscreen = () => {
    const el = containerRef.current?.parentElement
    if (!document.fullscreenElement) {
      el?.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  return (
    <div className="fixed inset-0 bg-black z-50 select-none">
      {/* Top controls */}
      <div className="fixed top-4 left-4 z-50 flex items-center gap-2">
        <button
          onClick={() => router.push(`/rooms/${roomId}`)}
          className="flex items-center gap-2 px-3 py-2 bg-black/60 backdrop-blur-sm rounded-lg text-white text-sm hover:bg-black/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {/* Mode badge */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-white text-xs font-medium flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isEditing ? "bg-yellow-400" : "bg-green-400"} animate-pulse`} />
        {isEditing ? "Edit Mode — Click to select object" : "360° Immersive View"}
      </div>

      {/* Right controls */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`p-2 backdrop-blur-sm rounded-lg text-white hover:bg-black/80 transition-colors ${isEditing ? "bg-yellow-500/60" : "bg-black/60"}`}
        >
          <Paintbrush className="w-4 h-4" />
        </button>
        <button onClick={zoomIn} className="p-2 bg-black/60 backdrop-blur-sm rounded-lg text-white hover:bg-black/80">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button onClick={zoomOut} className="p-2 bg-black/60 backdrop-blur-sm rounded-lg text-white hover:bg-black/80">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={resetView} className="p-2 bg-black/60 backdrop-blur-sm rounded-lg text-white hover:bg-black/80">
          <RotateCcw className="w-4 h-4" />
        </button>
        <button onClick={toggleFullscreen} className="p-2 bg-black/60 backdrop-blur-sm rounded-lg text-white hover:bg-black/80">
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-40 bg-black flex items-center justify-center">
          <div className="text-center text-white">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full border-2 border-white/20 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            </div>
            <p className="text-lg font-medium">Loading 360° View...</p>
            <p className="text-sm text-white/60 mt-2">Preparing immersive experience</p>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-yellow-500/20 backdrop-blur-sm rounded-lg text-yellow-300 text-xs">
          {error}
        </div>
      )}

      {/* Three.js canvas container */}
      <div ref={containerRef} className={`w-full h-full ${isEditing ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"}`} />

      {/* Edit overlay at bottom */}
      {isEditing && selectedObj && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
          <div className="bg-black/80 backdrop-blur-xl rounded-xl p-4 border border-white/10">
            <p className="text-white text-sm mb-3">
              Editing: <span className="text-yellow-400 font-medium">{selectedObj}</span>
            </p>
            <div className="flex gap-2">
              <input
                value={editCommand}
                onChange={(e) => setEditCommand(e.target.value)}
                placeholder="e.g. Make it blue, Replace with modern sofa..."
                className="flex-1 px-3 py-2 bg-white/10 text-white rounded-lg text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/30"
                onKeyDown={(e) => e.key === "Enter" && handleVREdit()}
              />
              <button
                onClick={handleVREdit}
                disabled={editLoading || !editCommand}
                className="px-4 py-2 bg-white text-black rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-1"
              >
                {editLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom instructions */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-4 px-4 py-2 bg-black/60 backdrop-blur-sm rounded-full text-white text-xs">
          <span className="opacity-60">← Drag to look around</span>
          <div className="w-1 h-1 rounded-full bg-white/30" />
          <span className="opacity-60">Scroll to zoom →</span>
          {isEditing && (
            <>
              <div className="w-1 h-1 rounded-full bg-white/30" />
              <span className="opacity-60 text-yellow-300">Click to select object</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
