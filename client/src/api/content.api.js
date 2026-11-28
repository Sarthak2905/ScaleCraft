// Plain functions that call the API and return just the data.
// They know nothing about React — hooks/useContent.js wraps them with React Query.
import { api } from '../lib/api'

// GET /api/<resource>?params  → array of items
export const fetchList = async (resource, params = {}) => {
  const { data } = await api.get(`/${resource}`, { params })
  return data.data
}

// GET /api/<resource>/<idOrSlug>  → one item
export const fetchOne = async (resource, idOrSlug) => {
  const { data } = await api.get(`/${resource}/${idOrSlug}`)
  return data.data
}

// GET /api/projects/categories  → ["All", ...]
export const fetchProjectCategories = async () => {
  const { data } = await api.get('/projects/categories')
  return data.data
}
