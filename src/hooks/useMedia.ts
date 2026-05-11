import { useCallback, useEffect, useRef, useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import type { MediaItem, PaginatedResponse } from '@/lib/types'

interface UseMediaReturn {
  media: MediaItem[]
  isLoading: boolean
  isFetchingMore: boolean
  hasMore: boolean
  loadMore: () => void
  deleteMedia: (id: string) => Promise<void>
  prependMedia: (item: MediaItem) => void
  sentinelRef: (node: HTMLDivElement | null) => void
}

const PER_PAGE = 30

export function useMedia(): UseMediaReturn {
  const [media, setMedia] = useState<MediaItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFetchingMore, setIsFetchingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [page, setPage] = useState(1)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const hasMoreRef = useRef(false)
  const isFetchingMoreRef = useRef(false)
  const loadMoreRef = useRef<() => void>(() => undefined)

  // Keep refs in sync so the IntersectionObserver closure is always current
  useEffect(() => { hasMoreRef.current = hasMore }, [hasMore])
  useEffect(() => { isFetchingMoreRef.current = isFetchingMore }, [isFetchingMore])

  // Initial load
  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    apiClient
      .get<PaginatedResponse<MediaItem>>(`/media?page=1&per_page=${PER_PAGE}`)
      .then(({ data }) => {
        if (cancelled) return
        setMedia(data.data)
        setHasMore(data.meta.page < data.meta.pages)
        setPage(1)
      })
      .catch(() => {
        // leave isLoading=false, empty grid shown
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  const loadMore = useCallback(() => {
    if (isFetchingMoreRef.current || !hasMoreRef.current) return
    const nextPage = page + 1
    setIsFetchingMore(true)
    apiClient
      .get<PaginatedResponse<MediaItem>>(`/media?page=${nextPage}&per_page=${PER_PAGE}`)
      .then(({ data }) => {
        setMedia((prev) => [...prev, ...data.data])
        setHasMore(data.meta.page < data.meta.pages)
        setPage(nextPage)
      })
      .catch(() => {
        // swallow — user can scroll again
      })
      .finally(() => setIsFetchingMore(false))
  }, [page])

  // Keep loadMoreRef current so the observer closure stays fresh
  useEffect(() => { loadMoreRef.current = loadMore }, [loadMore])

  const sentinelRef = useCallback((node: HTMLDivElement | null) => {
    observerRef.current?.disconnect()
    if (!node) return
    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreRef.current && !isFetchingMoreRef.current) {
        loadMoreRef.current()
      }
    })
    observerRef.current.observe(node)
  }, [])

  const deleteMedia = useCallback(async (id: string) => {
    await apiClient.delete(`/media/${id}`)
    setMedia((prev) => prev.filter((m) => m.id !== id))
  }, [])

  const prependMedia = useCallback((item: MediaItem) => {
    setMedia((prev) => [item, ...prev])
  }, [])

  return { media, isLoading, isFetchingMore, hasMore, loadMore, deleteMedia, prependMedia, sentinelRef }
}
