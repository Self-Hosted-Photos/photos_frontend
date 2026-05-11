import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import type { TimelineGroup } from '@/lib/types'

interface UseTimelineReturn {
  groups: TimelineGroup[]
  isLoading: boolean
  error: string | null
}

export function useTimeline(): UseTimelineReturn {
  const [groups, setGroups] = useState<TimelineGroup[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)

    apiClient
      .get<TimelineGroup[]>('/media/timeline')
      .then(({ data }) => {
        if (!cancelled) setGroups(data)
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load timeline.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  return { groups, isLoading, error }
}
