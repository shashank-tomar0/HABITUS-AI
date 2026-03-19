"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, X, FileImage } from "lucide-react"

interface UploadDropzoneProps {
  onFile: (file: File) => void
  isLoading?: boolean
}

export function UploadDropzone({ onFile, isLoading = false }: UploadDropzoneProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [fileSize, setFileSize] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError(null)
      if (rejectedFiles.length > 0) {
        const err = rejectedFiles[0].errors[0]
        setError(err.message)
        return
      }
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        setFileName(file.name)
        setFileSize((file.size / 1024 / 1024).toFixed(2) + " MB")
        const reader = new FileReader()
        reader.onload = () => setPreview(reader.result as string)
        reader.readAsDataURL(file)
        onFile(file)
      }
    },
    [onFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    disabled: isLoading,
  })

  const clearFile = () => {
    setPreview(null)
    setFileName(null)
    setFileSize(null)
    setError(null)
  }

  if (preview) {
    return (
      <div className="border border-[var(--border-color)] rounded-lg p-4 bg-[var(--card)]">
        <div className="flex items-start gap-4">
          <img
            src={preview}
            alt="Preview"
            className="w-32 h-24 object-cover rounded-lg"
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{fileName}</p>
            <p className="text-xs text-[var(--muted-foreground)]">{fileSize}</p>
          </div>
          {!isLoading && (
            <button
              onClick={clearFile}
              className="p-1 hover:bg-[var(--secondary)] rounded transition-colors"
            >
              <X className="w-4 h-4 text-[var(--muted-foreground)]" />
            </button>
          )}
        </div>
        {isLoading && (
          <div className="mt-3 flex items-center gap-2">
            <div className="loader" />
            <span className="text-sm text-[var(--muted-foreground)]">Processing...</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all
          ${isDragActive ? "border-foreground bg-[var(--secondary)]" : "border-[var(--border-color)] hover:border-[var(--muted-foreground)]"}
          ${isLoading ? "opacity-50 pointer-events-none" : ""}`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          {isDragActive ? (
            <FileImage className="w-12 h-12 text-foreground" />
          ) : (
            <Upload className="w-12 h-12 text-[var(--muted-foreground)]" />
          )}
          <div>
            <p className="text-lg font-medium text-foreground">
              {isDragActive ? "Drop your room photo here" : "Upload a room photo"}
            </p>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">
              Drag and drop or click to browse. JPEG, PNG, or WebP up to 10MB.
            </p>
          </div>
        </div>
      </div>
      {error && (
        <p className="mt-2 text-sm text-danger">{error}</p>
      )}
    </div>
  )
}
