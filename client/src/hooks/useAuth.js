// Auth state lives in the React Query cache under ['auth', 'me'] — no Context needed.
//   undefined → still checking | null → logged out | { name, email, … } → logged in
import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchMe, login, logout, changePassword } from '../api/auth.api'
import { setUnauthorizedHandler } from '../lib/api'

export const authKeys = { me: ['auth', 'me'] }

export const useMe = () =>
  useQuery({
    queryKey: authKeys.me,
    queryFn: fetchMe,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

// Wipe everything an admin loaded, keep public content cache
const clearAdminCache = (queryClient) => {
  queryClient.removeQueries({ queryKey: ['admin'] })
  queryClient.setQueryData(authKeys.me, null)
}

export const useLogin = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: login,
    onSuccess: (admin) => queryClient.setQueryData(authKeys.me, admin),
  })
}

export const useLogout = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSettled: () => clearAdminCache(queryClient), // even if the request fails, log out locally
  })
}

export const useChangePassword = () => useMutation({ mutationFn: changePassword })

// Mounted once in AdminLayout: any 401 from an admin request → treat as logged out.
// ProtectedRoute then redirects to /admin/login?expired=1
export const useSessionExpiryHandler = () => {
  const queryClient = useQueryClient()
  useEffect(() => {
    setUnauthorizedHandler(() => {
      sessionStorage.setItem('sc_session_expired', '1') // set BEFORE the redirect happens
      clearAdminCache(queryClient)
    })
    return () => setUnauthorizedHandler(null)
  }, [queryClient])
}
