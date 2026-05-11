import { useState } from 'react'
import { useAlbums } from '@/hooks/useAlbums'
import { AlbumCard } from '@/components/albums/AlbumCard'
import { CreateAlbumModal } from '@/components/albums/CreateAlbumModal'
import { Button } from '@/components/ui/Button'

export function AlbumsPage() {
  const { albums, isLoading, createAlbum, deleteAlbum } = useAlbums()
  const [showCreateModal, setShowCreateModal] = useState(false)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Albums</h1>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowCreateModal(true)}
          data-testid="new-album-btn"
        >
          New Album
        </Button>
      </div>

      {isLoading ? (
        <div className="media-grid" data-testid="albums-loading">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton album-card" style={{ height: '220px' }} />
          ))}
        </div>
      ) : albums.length === 0 ? (
        <div className="empty-state" data-testid="albums-empty">
          <p className="empty-state-title">No albums yet — create your first album</p>
        </div>
      ) : (
        <div className="media-grid" data-testid="albums-grid">
          {albums.map((album) => (
            <AlbumCard key={album.id} album={album} onDelete={deleteAlbum} />
          ))}
        </div>
      )}

      <CreateAlbumModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={createAlbum}
      />
    </div>
  )
}
