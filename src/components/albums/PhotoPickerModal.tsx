import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import type { MediaItem, PaginatedResponse } from '@/lib/types'
import { formatDate } from '@/lib/format'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

interface PhotoPickerModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (mediaIds: string[]) => Promise<void>
  existingMediaIds: Set<string>
}

export function PhotoPickerModal({ isOpen, onClose, onAdd, existingMediaIds }: PhotoPickerModalProps) {
  const [media, setMedia] = useState<MediaItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [isAdding, setIsAdding] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setIsLoading(true)
    setSelected(new Set())
    apiClient
      .get<PaginatedResponse<MediaItem>>('/media?per_page=100')
      .then(({ data }) => setMedia(data.data))
      .catch(() => undefined)
      .finally(() => setIsLoading(false))
  }, [isOpen])

  const toggle = (id: string) => {
    if (existingMediaIds.has(id)) return
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleAdd = async () => {
    if (selected.size === 0) return
    setIsAdding(true)
    try {
      await onAdd(Array.from(selected))
      setSelected(new Set())
      onClose()
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Photos" maxWidth="720px">
      <div className="modal-body">
        {isLoading ? (
          <div className="photo-picker-grid" data-testid="picker-loading">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '1', borderRadius: 4 }} />
            ))}
          </div>
        ) : media.length === 0 ? (
          <p className="text-secondary" data-testid="picker-empty">No photos in your library yet.</p>
        ) : (
          <div className="photo-picker-grid" data-testid="photo-picker-grid">
            {media.map((item) => {
              const alreadyAdded = existingMediaIds.has(item.id)
              const isSelected = selected.has(item.id)
              const filename = item.original_path.split('/').pop() ?? item.original_path
              return (
                <div
                  key={item.id}
                  className={`photo-picker-item${isSelected ? ' selected' : ''}${alreadyAdded ? ' already-added' : ''}`}
                  onClick={() => toggle(item.id)}
                  role="checkbox"
                  aria-checked={isSelected}
                  aria-disabled={alreadyAdded}
                  tabIndex={alreadyAdded ? -1 : 0}
                  onKeyDown={(e) => e.key === 'Enter' && toggle(item.id)}
                  aria-label={alreadyAdded ? `${filename} — Already added` : filename}
                  data-testid={`picker-item-${item.id}`}
                >
                  <div className="photo-picker-thumb">
                    <div className="skeleton" style={{ width: '100%', height: '100%' }} />
                  </div>
                  <div
                    className={`photo-picker-check${isSelected ? ' checked' : ''}`}
                    aria-hidden="true"
                  >
                    {isSelected && '✓'}
                  </div>
                  {alreadyAdded && (
                    <div className="photo-picker-badge" aria-hidden="true">
                      Added
                    </div>
                  )}
                  <div className="photo-picker-label">{formatDate(item.captured_at ?? item.created_at)}</div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div className="modal-footer">
        <Button
          variant="primary"
          size="sm"
          onClick={handleAdd}
          isLoading={isAdding}
          disabled={selected.size === 0}
          data-testid="picker-add-btn"
        >
          Add {selected.size > 0 ? `${selected.size} ` : ''}photo{selected.size !== 1 ? 's' : ''}
        </Button>
        <Button variant="ghost" size="sm" onClick={onClose} data-testid="picker-cancel-btn">
          Cancel
        </Button>
      </div>
    </Modal>
  )
}
