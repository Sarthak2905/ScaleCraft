import { api } from '../lib/api'

export const fetchSettings = async () => (await api.get('/settings')).data.data
export const saveSettings = async (body) => (await api.put('/settings', body)).data.data
