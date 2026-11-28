import { api } from '../lib/api'

// Returns the admin, or null if not logged in (401 is a normal answer here, not an error)
export const fetchMe = async () => {
  try {
    const { data } = await api.get('/auth/me')
    return data.admin
  } catch (err) {
    if (err.response?.status === 401) return null
    throw err
  }
}

export const login = async (credentials) => {
  const { data } = await api.post('/auth/login', credentials)
  return data.admin
}

export const logout = async () => {
  await api.post('/auth/logout')
}

export const changePassword = async (body) => {
  const { data } = await api.patch('/auth/change-password', body)
  return data
}
