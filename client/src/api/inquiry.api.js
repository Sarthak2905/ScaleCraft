import { api } from '../lib/api'

// POST /api/inquiries → { success, message, id }
export const submitInquiry = async (payload) => {
  const { data } = await api.post('/inquiries', payload)
  return data
}
