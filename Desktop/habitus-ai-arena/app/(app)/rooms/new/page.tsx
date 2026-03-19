"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { UploadDropzone } from "@/components/ui/upload-dropzone"
import { api } from "@/lib/api"
import { useStore } from "@/lib/store"
import { toast } from "sonner"
import { ArrowRight, CheckCircle, Scan, Box, Ruler } from "lucide-react"

export default function NewRoomPage() {
  const router = useRouter()
  const setRoomId = useStore((s) => s.setRoomId)
  const [step, setStep] = useState<"upload" | "scanning" | "results">("upload")
  const [scanResult, setScanResult] = useState<{
    room_id: string
    objects: { label: string; confidence: number }[]
    dimensions: { width_cm: number; depth_cm: number; ceiling_cm: number }
  } | null>(null)
  const [scanStatus, setScanStatus] = useState("Initializing scan...")
  const [file, setFile] = useState<File | null>(null)

  const statusMessages = [
    "Initializing scan...",
    "Detecting objects with YOLOv8...",
    "Mapping depth with MiDaS...",
    "Computing spatial geometry...",
    "Building room graph...",
    "Scan complete!",
  ]

  const handleFile = async (f: File) => {
    setFile(f)
  }

  const handleAnalyse = async () => {
    if (!file) return
    setStep("scanning")

    // Animate status messages
    let i = 0
    const interval = setInterval(() => {
      i++
      if (i < statusMessages.length) setScanStatus(statusMessages[i])
      else clearInterval(interval)
    }, 1500)

    try {
      const result = await api.rooms.scan(file)
      clearInterval(interval)
      setScanStatus(statusMessages[statusMessages.length - 1])
      setScanResult({
        room_id: result.room_id,
        objects: result.objects,
        dimensions: result.dimensions,
      })
      setRoomId(result.room_id)
      setTimeout(() => setStep("results"), 500)
    } catch (e) {
      clearInterval(interval)
      toast.error("Scan failed. Please try again.")
      setStep("upload")
    }
  }

  if (step === "scanning") {
    return (
      <div className="max-w-lg mx-auto text-center py-24">
        <div className="relative w-20 h-20 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-2 border-foreground/20" />
          <div className="absolute inset-0 rounded-full border-2 border-foreground border-t-transparent animate-spin" />
          <Scan className="absolute inset-0 m-auto w-8 h-8 text-foreground" />
        </div>
        <h2 className="text-xl font-bold text-foreground">{scanStatus}</h2>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Our AI agents are analysing your room...
        </p>
        <div className="mt-8 flex justify-center gap-3">
          {statusMessages.slice(0, -1).map((msg, i) => (
            <div
              key={msg}
              className={`w-2 h-2 rounded-full transition-colors ${statusMessages.indexOf(scanStatus) >= i ? "bg-success" : "bg-[var(--muted)]"
                }`}
            />
          ))}
        </div>
      </div>
    )
  }

  if (step === "results" && scanResult) {
    return (
      <div className="max-w-lg mx-auto py-16">
        <div className="text-center mb-8">
          <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground">Room analysed successfully</h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
            <div className="flex items-center gap-3 mb-3">
              <Box className="w-5 h-5 text-[var(--muted-foreground)]" />
              <h3 className="font-medium text-foreground">Detected Objects</h3>
              <span className="ml-auto text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">
                {scanResult.objects.length} found
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {scanResult.objects.map((obj, i) => (
                <span key={i} className="px-2 py-1 bg-[var(--secondary)] rounded text-xs text-foreground">
                  {obj.label} ({(obj.confidence * 100).toFixed(0)}%)
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
            <div className="flex items-center gap-3 mb-3">
              <Ruler className="w-5 h-5 text-[var(--muted-foreground)]" />
              <h3 className="font-medium text-foreground">Room Dimensions</h3>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-2xl font-bold text-foreground">{(scanResult.dimensions.width_cm / 100).toFixed(1)}m</p>
                <p className="text-xs text-[var(--muted-foreground)]">Width</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{(scanResult.dimensions.depth_cm / 100).toFixed(1)}m</p>
                <p className="text-xs text-[var(--muted-foreground)]">Depth</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{(scanResult.dimensions.ceiling_cm / 100).toFixed(1)}m</p>
                <p className="text-xs text-[var(--muted-foreground)]">Ceiling</p>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={() => router.push(`/rooms/${scanResult.room_id}`)}
          className="mt-6 w-full py-3 bg-foreground text-background rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-foreground/90 transition-colors"
        >
          Continue to Design
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto py-8">
      <h1 className="text-2xl font-bold text-foreground mb-2">Scan a New Room</h1>
      <p className="text-[var(--muted-foreground)] mb-8">Upload a photo and our AI agents will analyse the space.</p>

      <UploadDropzone onFile={handleFile} isLoading={false} />

      {file && (
        <button
          onClick={handleAnalyse}
          className="mt-6 w-full py-3 bg-foreground text-background rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-foreground/90 transition-colors"
        >
          <Scan className="w-4 h-4" />
          Analyse Room
        </button>
      )}
    </div>
  )
}
