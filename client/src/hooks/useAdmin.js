// React Query hooks for admin data. Every key starts with 'admin' so logout can wipe them all.
import { useQuery, useQueries } from '@tanstack/react-query'
import { fetchInquiryStats, fetchInquiries, fetchAdminList } from '../api/admin.api'

export const adminKeys = {
  inquiryStats: ['admin', 'inquiries', 'stats'],
  inquiries: (params) => ['admin', 'inquiries', 'list', params],
  content: (resource) => ['admin', 'content', resource],
}

// Polls every 60s so the sidebar "unread" badge updates while you work
export const useInquiryStats = () =>
  useQuery({
    queryKey: adminKeys.inquiryStats,
    queryFn: fetchInquiryStats,
    refetchInterval: 60 * 1000,
    staleTime: 30 * 1000,
  })

export const useInquiries = (params = {}, options = {}) =>
  useQuery({
    queryKey: adminKeys.inquiries(params),
    queryFn: () => fetchInquiries(params),
    staleTime: 30 * 1000,
    ...options,
  })

// Content resources shown on the dashboard (path in API → label)
export const CONTENT_RESOURCES = [
  { resource: 'services', label: 'Services', to: '/admin/services' },
  { resource: 'projects', label: 'Projects', to: '/admin/projects' },
  { resource: 'team', label: 'Team', to: '/admin/team' },
  { resource: 'testimonials', label: 'Testimonials', to: '/admin/testimonials' },
  { resource: 'clients', label: 'Clients', to: '/admin/clients' },
  { resource: 'case-studies', label: 'Case Studies', to: '/admin/case-studies' },
  { resource: 'faqs', label: 'FAQs', to: '/admin/faqs' },
]

// Runs the 7 requests in parallel: [{ data, isPending, ... }, ...]
export const useContentCounts = () =>
  useQueries({
    queries: CONTENT_RESOURCES.map(({ resource }) => ({
      queryKey: adminKeys.content(resource),
      queryFn: () => fetchAdminList(resource),
      staleTime: 60 * 1000,
    })),
  })
