// Admin-only API calls (all require the login cookie)
import { api } from '../lib/api'

export const fetchInquiryStats = async () => {
  const { data } = await api.get('/inquiries/stats')
  return data.data
}

export const fetchInquiries = async (params = {}) => {
  const { data } = await api.get('/inquiries', { params })
  return data // { data, pagination }
}

// All items of one content type, INCLUDING drafts
export const fetchAdminList = async (resource, params = {}) => {
  const { data } = await api.get(`/${resource}/admin/all`, { params })
  return data.data
}
