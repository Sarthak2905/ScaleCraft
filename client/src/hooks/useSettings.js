// Site settings (contact info, socials, hero text, stats, SEO…), shared by every page.
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { fetchSettings, saveSettings } from '../api/settings.api'
import { DEFAULT_SETTINGS } from '../lib/siteDefaults'

export const settingsKey = ['settings']

// Returns { settings, isPending, isError, … }. `settings` is never undefined:
// while loading or if the API is down, the defaults are used so the site still renders.
export const useSettings = () => {
  const query = useQuery({
    queryKey: settingsKey,
    queryFn: fetchSettings,
    staleTime: 10 * 60 * 1000, // changes rarely
    retry: 1,
    retryOnMount: false, // API down → use defaults; don't re-request every time a component mounts
  })
  return { ...query, settings: query.data ?? DEFAULT_SETTINGS }
}

export const useSaveSettings = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: saveSettings,
    // The response IS the new settings → put it straight into the cache, no refetch needed
    onSuccess: (data) => {
      qc.setQueryData(settingsKey, data)
      toast.success('Settings saved — live on the website')
    },
  })
}

// Helpers for components
export const whatsappLink = (number, text = '') =>
  number ? `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null
export const telLink = (phone) => (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : null)
