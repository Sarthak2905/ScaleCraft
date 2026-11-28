// React Query hooks for every content type. Pages just call:
//   const { data, isPending, isError, refetch } = useServices()
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { fetchList, fetchProjectCategories } from '../api/content.api'

// Query keys = cache addresses. Same key anywhere in the app → same cached data.
// Phase 7 (admin) will invalidate these after edits, e.g. invalidateQueries({ queryKey: contentKeys.all('services') })
export const contentKeys = {
  all: (resource) => ['content', resource],
  list: (resource, params = {}) => ['content', resource, 'list', params],
  categories: () => ['content', 'projects', 'categories'],
}

const useList = (resource, params, options = {}) =>
  useQuery({
    queryKey: contentKeys.list(resource, params),
    queryFn: () => fetchList(resource, params),
    ...options,
  })

export const useServices = () => useList('services')
export const useTeam = () => useList('team')
export const useTestimonials = () => useList('testimonials')
export const useClients = () => useList('clients')
export const useCaseStudies = () => useList('case-studies')
export const useFaqs = () => useList('faqs')

// useProjects({ category: 'E-commerce' }) or useProjects({ featured: true })
// keepPreviousData: while a new category loads, keep showing the old grid instead of flashing a skeleton
export const useProjects = ({ category = 'All', featured = false } = {}) => {
  const params = {}
  if (category && category !== 'All') params.category = category
  if (featured) params.featured = true
  return useList('projects', params, { placeholderData: keepPreviousData })
}

export const useProjectCategories = () =>
  useQuery({ queryKey: contentKeys.categories(), queryFn: fetchProjectCategories })
