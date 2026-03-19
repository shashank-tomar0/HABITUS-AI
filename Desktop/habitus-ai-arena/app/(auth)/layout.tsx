import Link from "next/link"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
          <span className="text-black font-bold text-lg">H</span>
        </div>
        <span className="text-2xl font-semibold text-foreground">Habitus AI</span>
      </Link>
      {children}
    </div>
  )
}
