"use client"

import { useState, useEffect, useRef } from "react"
import { Mic, MicOff, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface VoiceInputProps {
  onTranscript: (text: string) => void
  className?: string
}

export function VoiceInput({ onTranscript, className = "" }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [supported, setSupported] = useState(true)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setSupported(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = "en-IN"

    recognition.onresult = (event: any) => {
      let final = ""
      let interim = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          final += t
        } else {
          interim += t
        }
      }
      setTranscript(interim || final)
      if (final) {
        onTranscript(final)
        setTranscript("")
        setIsListening(false)
      }
    }

    recognition.onerror = (event: any) => {
      console.error("Speech error:", event.error)
      if (event.error !== "no-speech") {
        toast.error("Voice input failed")
      }
      setIsListening(false)
      setTranscript("")
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition

    return () => {
      recognition.abort()
    }
  }, [onTranscript])

  const toggleListening = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
      setTranscript("")
    }
  }

  if (!supported) return null

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        onClick={toggleListening}
        className={`p-2.5 rounded-lg transition-all ${
          isListening
            ? "bg-red-500 text-white animate-pulse"
            : "bg-[var(--secondary)] text-foreground hover:bg-[var(--secondary)]/80"
        }`}
        title={isListening ? "Stop listening" : "Voice input"}
      >
        {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
      </button>
      {transcript && (
        <span className="text-xs text-[var(--muted-foreground)] italic truncate max-w-[200px]">
          &ldquo;{transcript}&rdquo;
        </span>
      )}
    </div>
  )
}
