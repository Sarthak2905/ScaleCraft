// Admin write operations. All require the login cookie.
import { api } from '../lib/api'

// ---------- Content (services, projects, team, …) ----------
export const createItem = async (resource, body) => (await api.post(`/${resource}`, body)).data.data
export const updateItem = async (resource, id, body) => (await api.patch(`/${resource}/${id}`, body)).data.data
export const deleteItem = async (resource, id) => (await api.delete(`/${resource}/${id}`)).data
export const reorderItems = async (resource, ids) => (await api.patch(`/${resource}/admin/reorder`, { ids })).data

// ---------- Inquiries ----------
export const fetchInquiry = async (id) => (await api.get(`/inquiries/${id}`)).data.data
export const setInquiryStatus = async (id, status) => (await api.patch(`/inquiries/${id}`, { status })).data.data
export const markInquiryUnread = async (id) => (await api.patch(`/inquiries/${id}/unread`)).data.data
export const addInquiryNote = async (id, text) => (await api.post(`/inquiries/${id}/notes`, { text })).data.data
export const deleteInquiryNote = async (id, noteId) => (await api.delete(`/inquiries/${id}/notes/${noteId}`)).data.data
export const deleteInquiry = async (id) => (await api.delete(`/inquiries/${id}`)).data
