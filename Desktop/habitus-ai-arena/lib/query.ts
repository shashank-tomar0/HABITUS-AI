import { QueryClient } from "@tanstack/react-query"

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,     // 2 minutes
      gcTime: 1000 * 60 * 10,       // 10 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
})

export const queryKeys = {
  rooms: () => ["rooms"] as const,
  room: (id: string) => ["rooms", id] as const,
  session: (id: string) => ["sessions", id] as const,
  products: (roomId: string) => ["products", roomId] as const,
  render: (sessionId: string) => ["render", sessionId] as const,
  analytics: () => ["analytics"] as const,
}
