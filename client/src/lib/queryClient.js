// One QueryClient for the whole app = one shared cache.
// Visit Home → services are cached → open Services page → shown instantly, no second request.
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // data counts as "fresh" for 5 min → no refetch while navigating
      gcTime: 30 * 60 * 1000, // unused cache is kept 30 min
      retry: 1, // one automatic retry on network/server errors
      refetchOnWindowFocus: false, // marketing content doesn't change every second
    },
  },
})
