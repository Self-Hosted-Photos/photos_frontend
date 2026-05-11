import { useCallback, useEffect, useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import type { AlbumDetail } from '@/lib/types'

interface UseAlbumDetailReturn {
  album: AlbumDetail | null
  isLoading: boolean
  addMedia: (mediaIds: string[]) => Promise<void>
  removeMedia: (mediaId: string) => Promise<void>
}

export function useAlbumDetail(albumId: string): UseAlbumDetailReturn {
  const [album, setAlbum] = useState<AlbumDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchAlbum = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data } = await apiClient.get<AlbumDetail>(`/albums/${albumId}`)
      setAlbum(data)
    } catch {
      // leave album null
    } finally {
      setIsLoading(false)
    }
  }, [albumId])

  useEffect(() => {
    fetchAlbum()
  }, [fetchAlbum])

  const addMedia = useCallback(async (mediaIds: string[]): Promise<void> => {
    await apiClient.post(`/albums/${albumId}/media`, { media_ids: mediaIds })
    await fetchAlbum()
  }, [albumId, fetchAlbum])

  const removeMedia = useCallback(async (mediaId: string): Promise<void> => {
    await apiClient.delete(`/albums/${albumId}/media/${mediaId}`)
    await fetchAlbum()
  }, [albumId, fetchAlbum])

  return { album, isLoading, addMedia, removeMedia }
}
