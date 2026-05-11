import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Album } from '@/lib/types'
import { Button } from '@/components/ui/Button'

interface AlbumCardProps {
  album: Album
  onDelete: (id: string) => Promise<void>
}

export function AlbumCard({ album, onDelete }: AlbumCardProps) {
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleCardClick = () => {
    if (!confirmDelete) navigate(`/album/${album.id}`)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete(album.id)
    } finally {
      setIsDeleting(false)
      setConfirmDelete(false)
    }
  }

  return (
    <div className="album-card" data-testid={`album-card-${album.id}`}>
      <div
        className="album-cover"
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
        aria-label={`Open album: ${album.title}`}
        data-testid={`album-cover-${album.id}`}
      >
        <div className="album-cover-placeholder" aria-hidden="true">
          <span style={{ fontSize: '2rem' }}>🖼</span>
        </div>
      </div>

      <div className="album-info">
        <span className="album-title">{album.title}</span>
        <span className="album-count">
          {album.media_count} photo{album.media_count !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="album-actions">
        {confirmDelete ? (
          <>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
              Delete album?
            </span>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleDelete}
              data-testid={`confirm-delete-album-${album.id}`}
            >
              Delete
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(false)}
              data-testid={`cancel-delete-album-${album.id}`}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmDelete(true)}
            data-testid={`delete-album-btn-${album.id}`}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  )
}
