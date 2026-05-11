import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAlbumDetail } from '@/hooks/useAlbumDetail'
import { useAlbums } from '@/hooks/useAlbums'
import { MediaCard } from '@/components/media/MediaCard'
import { MediaDetailModal } from '@/components/media/MediaDetailModal'
import { PhotoPickerModal } from '@/components/albums/PhotoPickerModal'
import { Button } from '@/components/ui/Button'
import type { MediaItem } from '@/lib/types'

export function AlbumDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { album, isLoading, addMedia, removeMedia } = useAlbumDetail(id ?? '')
  const { deleteAlbum } = useAlbums()
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null)
  const [showPicker, setShowPicker] = useState(false)
  const [confirmDeleteAlbum, setConfirmDeleteAlbum] = useState(false)
  const [isDeletingAlbum, setIsDeletingAlbum] = useState(false)

  const handleDeleteAlbum = async () => {
    if (!album) return
    setIsDeletingAlbum(true)
    try {
      await deleteAlbum(album.id)
      navigate('/albums')
    } finally {
      setIsDeletingAlbum(false)
      setConfirmDeleteAlbum(false)
    }
  }

  const existingIds = new Set(album?.items.map((i) => i.id) ?? [])

  if (isLoading) {
    return (
      <div className="page" data-testid="album-detail-loading">
        <div className="skeleton skeleton-title" style={{ width: '200px', marginBottom: 'var(--space-4)' }} />
        <div className="media-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton skeleton-thumb media-card" />
          ))}
        </div>
      </div>
    )
  }

  if (!album) {
    return (
      <div className="page">
        <div className="alert alert-error" data-testid="album-not-found">Album not found.</div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/albums')} style={{ marginTop: 'var(--space-4)' }}>
          Back to Albums
        </Button>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/albums')}
            data-testid="back-to-albums"
          >
            ← Albums
          </Button>
          <div>
            <h1 className="page-title" data-testid="album-title">{album.title}</h1>
            {album.description && (
              <p className="text-secondary" data-testid="album-description">{album.description}</p>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowPicker(true)}
            data-testid="add-photos-btn"
          >
            Add Photos
          </Button>
          {confirmDeleteAlbum ? (
            <>
              <Button
                variant="danger"
                size="sm"
                isLoading={isDeletingAlbum}
                onClick={handleDeleteAlbum}
                data-testid="confirm-delete-album"
              >
                Delete Album
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDeleteAlbum(false)}
                data-testid="cancel-delete-album"
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmDeleteAlbum(true)}
              data-testid="delete-album-btn"
            >
              Delete Album
            </Button>
          )}
        </div>
      </div>

      {album.items.length === 0 ? (
        <div className="empty-state" data-testid="album-empty">
          <p className="empty-state-title">No photos yet — add some with the button above</p>
        </div>
      ) : (
        <div className="media-grid" data-testid="album-media-grid">
          {album.items.map((item) => (
            <div key={item.id} style={{ position: 'relative' }}>
              <MediaCard item={item} onSelect={setSelectedMedia} />
              <button
                className="album-remove-btn"
                onClick={() => removeMedia(item.id)}
                aria-label={`Remove from album`}
                data-testid={`remove-media-${item.id}`}
                style={{
                  position: 'absolute',
                  top: 'var(--space-1)',
                  right: 'var(--space-1)',
                  background: 'rgba(0,0,0,0.6)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  lineHeight: '24px',
                  textAlign: 'center',
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <MediaDetailModal
        item={selectedMedia}
        onClose={() => setSelectedMedia(null)}
        onDelete={async () => undefined}
      />

      <PhotoPickerModal
        isOpen={showPicker}
        onClose={() => setShowPicker(false)}
        onAdd={addMedia}
        existingMediaIds={existingIds}
      />
    </div>
  )
}
