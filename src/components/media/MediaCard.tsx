import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import { formatDate } from '@/lib/format'
import type { MediaItem } from '@/lib/types'

interface MediaCardProps {
  item: MediaItem
  onSelect: (item: MediaItem) => void
}

export function MediaCard({ item, onSelect }: MediaCardProps) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null)

  useEffect(() => {
    let objectUrl: string | undefined

    apiClient
      .get(`/media/${item.id}/thumbnail`, { responseType: 'blob' })
      .then((res) => {
        objectUrl = URL.createObjectURL(res.data as Blob)
        setThumbnailUrl(objectUrl)
      })
      .catch(() => {
        // thumbnail load failure — card stays as skeleton
      })

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [item.id])

  const label = formatDate(item.captured_at ?? item.created_at)
  const filename = item.original_path.split('/').pop() ?? item.original_path

  return (
    <div
      className="media-card"
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(item)}
      aria-label={`Photo: ${filename}`}
      data-testid={`media-card-${item.id}`}
    >
      {thumbnailUrl ? (
        <img src={thumbnailUrl} alt={filename} loading="lazy" />
      ) : (
        <div className="skeleton skeleton-thumb" style={{ width: '100%', height: '100%' }} />
      )}

      <div className="media-card-overlay" aria-hidden="true">
        <div className="media-card-info">
          <span>{label}</span>
          <span>{filename}</span>
        </div>
      </div>
    </div>
  )
}
