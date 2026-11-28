// One shared Axios instance for every API call in the app.
// - Dev: baseURL is '/api' → Vite proxy forwards to http://localhost:5000
// - Prod: leave VITE_API_URL unset → '/api' on the site's own domain, forwarded to the API
//         by the Render static-site rewrite (render.yaml)
import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // send the HttpOnly JWT cookie
  timeout: 15000,
})

// Turn any Axios error into a plain readable message for the UI
export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong'

export const checkHealth = () => api.get('/health').then((res) => res.data)

// ---- Session expiry -------------------------------------------------------
// If ANY admin request comes back 401 (cookie expired, password changed elsewhere…),
// we tell the auth layer so it can send the admin back to the login page.
// The handler is registered from hooks/useAuth.js (avoids a circular import with queryClient).
let onUnauthorized = null
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isAuthCall = url.startsWith('/auth/login') || url.startsWith('/auth/me')
    if (error.response?.status === 401 && !isAuthCall && onUnauthorized) onUnauthorized()
    return Promise.reject(error)
  }
)
