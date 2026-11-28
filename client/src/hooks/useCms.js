// Content CMS hooks. The admin list for a resource is ONE cache entry (['admin','content',resource])
// shared with the dashboard counts. Lists are small, so search/filter happen in the browser.
//
// After every successful write we invalidate:
//   ['admin','content',resource] → admin list + dashboard counts refetch
//   ['content',resource]         → public site (lists, categories) refetches → changes show immediately
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { fetchAdminList } from '../api/admin.api'
import { createItem, updateItem, deleteItem, reorderItems } from '../api/cms.api'
import { adminKeys } from './useAdmin'
import { contentKeys } from './useContent'
import { getErrorMessage } from '../lib/api'

export const useAdminList = (resource) =>
  useQuery({ queryKey: adminKeys.content(resource), queryFn: () => fetchAdminList(resource), staleTime: 30 * 1000 })

const useInvalidate = (resource) => {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: adminKeys.content(resource) }),
      qc.invalidateQueries({ queryKey: contentKeys.all(resource) }),
    ])
}

export const useCreateItem = (resource, singular) => {
  const invalidate = useInvalidate(resource)
  return useMutation({
    mutationFn: (body) => createItem(resource, body),
    onSuccess: () => {
      toast.success(`${singular} created`)
      return invalidate()
    },
  })
}

export const useUpdateItem = (resource, singular) => {
  const invalidate = useInvalidate(resource)
  return useMutation({
    mutationFn: ({ id, body }) => updateItem(resource, id, body),
    onSuccess: () => {
      toast.success(`${singular} saved`)
      return invalidate()
    },
  })
}

export const useDeleteItem = (resource, singular) => {
  const invalidate = useInvalidate(resource)
  return useMutation({
    mutationFn: (id) => deleteItem(resource, id),
    onSuccess: () => {
      toast.success(`${singular} deleted`)
      return invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })
}

// OPTIMISTIC update: change the cached list immediately (switch flips instantly),
// roll back if the server says no. Used for publish/featured toggles.
export const useToggleField = (resource) => {
  const qc = useQueryClient()
  const key = adminKeys.content(resource)
  const invalidate = useInvalidate(resource)
  return useMutation({
    mutationFn: ({ id, field, value }) => updateItem(resource, id, { [field]: value }),
    onMutate: async ({ id, field, value }) => {
      await qc.cancelQueries({ queryKey: key }) // don't let an in-flight refetch overwrite us
      const previous = qc.getQueryData(key)
      qc.setQueryData(key, (old = []) => old.map((item) => (item._id === id ? { ...item, [field]: value } : item)))
      return { previous }
    },
    onError: (err, _vars, ctx) => {
      qc.setQueryData(key, ctx.previous)
      toast.error(getErrorMessage(err))
    },
    onSettled: invalidate,
  })
}

// OPTIMISTIC reorder for drag-and-drop. `orderedItems` = the full list in its new order.
export const useReorder = (resource) => {
  const qc = useQueryClient()
  const key = adminKeys.content(resource)
  const invalidate = useInvalidate(resource)
  return useMutation({
    mutationFn: (orderedItems) => reorderItems(resource, orderedItems.map((i) => i._id)),
    onMutate: async (orderedItems) => {
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData(key)
      qc.setQueryData(key, orderedItems.map((item, index) => ({ ...item, order: index })))
      return { previous }
    },
    onError: (err, _vars, ctx) => {
      qc.setQueryData(key, ctx.previous)
      toast.error(`Couldn't save the new order: ${getErrorMessage(err)}`)
    },
    onSuccess: () => toast.success('Order saved'),
    onSettled: invalidate,
  })
}
