import { useCallback, useEffect, useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import type { Album } from '@/lib/types'

interface UseAlbumsReturn {
  albums: Album[]
  isLoading: boolean
  createAlbum: (title: string, description?: string) => Promise<Album>
  deleteAlbum: (id: string) => Promise<void>
}

export function useAlbums(): UseAlbumsReturn {
  const [albums, setAlbums] = useState<Album[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    apiClient
      .get<Album[]>('/albums')
      .then(({ data }) => {
        if (!cancelled) setAlbums(data)
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  const createAlbum = useCallback(async (title: string, description?: string): Promise<Album> => {
    const { data } = await apiClient.post<Album>('/albums', { title, description })
    setAlbums((prev) => [data, ...prev])
    return data
  }, [])

  const deleteAlbum = useCallback(async (id: string): Promise<void> => {
    await apiClient.delete(`/albums/${id}`)
    setAlbums((prev) => prev.filter((a) => a.id !== id))
  }, [])

  return { albums, isLoading, createAlbum, deleteAlbum }
}
