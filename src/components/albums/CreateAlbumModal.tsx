import { useState } from 'react'
import type { FormEvent } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

interface CreateAlbumModalProps {
  isOpen: boolean
  onClose: () => void
  onCreate: (title: string, description?: string) => Promise<unknown>
}

export function CreateAlbumModal({ isOpen, onClose, onCreate }: CreateAlbumModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClose = () => {
    setTitle('')
    setDescription('')
    setError(null)
    onClose()
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Title is required')
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      await onCreate(title.trim(), description.trim() || undefined)
      setTitle('')
      setDescription('')
      onClose()
    } catch {
      setError('Failed to create album')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Album">
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          {error && (
            <div
              className="alert alert-error"
              style={{ marginBottom: 'var(--space-3)' }}
              data-testid="create-album-error"
            >
              {error}
            </div>
          )}
          <div className="form-field">
            <label className="form-label" htmlFor="album-title">
              Title
            </label>
            <input
              id="album-title"
              className="form-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              placeholder="My Album"
              data-testid="album-title-input"
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="album-description">
              Description (optional)
            </label>
            <textarea
              id="album-description"
              className="form-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Add a description…"
              data-testid="album-description-input"
            />
          </div>
        </div>
        <div className="modal-footer">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isLoading}
            data-testid="create-album-submit"
          >
            Create Album
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            type="button"
            data-testid="create-album-cancel"
          >
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  )
}
