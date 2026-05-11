import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import { formatBytes, formatDate } from '@/lib/format'
import type { MediaItem } from '@/lib/types'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

interface MediaDetailModalProps {
  item: MediaItem | null
  onClose: () => void
  onDelete: (id: string) => Promise<void>
  onShare?: (item: MediaItem) => void
}

export function MediaDetailModal({ item, onClose, onDelete, onShare }: MediaDetailModalProps) {
  const [streamUrl, setStreamUrl] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (!item) return
    setConfirmDelete(false)
    setStreamUrl(null)

    let objectUrl: string | undefined
    apiClient
      .get(`/media/${item.id}/stream`, { responseType: 'blob' })
      .then((res) => {
        objectUrl = URL.createObjectURL(res.data as Blob)
        setStreamUrl(objectUrl)
      })
      .catch(() => undefined)

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id])

  const handleDelete = async () => {
    if (!item) return
    setIsDeleting(true)
    try {
      await onDelete(item.id)
      onClose()
    } finally {
      setIsDeleting(false)
      setConfirmDelete(false)
    }
  }

  const filename = item
    ? (item.original_path.split('/').pop() ?? item.original_path)
    : ''

  return (
    <Modal
      isOpen={item !== null}
      onClose={onClose}
      title={filename}
      maxWidth="680px"
      data-testid="media-detail-modal"
    >
      <div className="modal-body">
        <div className="media-detail-img-wrap" data-testid="media-detail-image-wrap">
          {streamUrl ? (
            <img src={streamUrl} alt={filename} data-testid="media-detail-img" />
          ) : (
            <div
              className="skeleton"
              style={{ width: '100%', height: '320px' }}
              data-testid="media-detail-loading"
            />
          )}
        </div>

        {item && (
          <div className="media-detail-meta" data-testid="media-detail-meta">
            <span className="media-detail-label">Date</span>
            <span className="media-detail-value" data-testid="media-detail-date">
              {formatDate(item.captured_at ?? item.created_at)}
            </span>

            <span className="media-detail-label">Size</span>
            <span className="media-detail-value" data-testid="media-detail-size">
              {formatBytes(item.file_size_bytes)}
            </span>

            <span className="media-detail-label">Type</span>
            <span className="media-detail-value">{item.media_type}</span>
          </div>
        )}
      </div>

      <div className="modal-footer">
        {onShare && item && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onShare(item)}
            data-testid="media-share-btn"
          >
            Share
          </Button>
        )}

        {confirmDelete ? (
          <>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginRight: 'auto' }}>
              Delete this photo?
            </span>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleDelete}
              data-testid="confirm-delete-media"
            >
              Delete
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(false)}
              data-testid="cancel-delete-media"
            >
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              data-testid="delete-media-btn"
            >
              Delete
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose} data-testid="close-media-modal">
              Close
            </Button>
          </>
        )}
      </div>
    </Modal>
  )
}
