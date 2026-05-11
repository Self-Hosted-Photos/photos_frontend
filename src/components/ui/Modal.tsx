import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  maxWidth?: string
  'data-testid'?: string
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = '520px',
  'data-testid': testId,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div
      className="modal-backdrop"
      onClick={onClose}
      data-testid={testId ?? 'modal-backdrop'}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
        data-testid="modal"
      >
        {title != null && (
          <div className="modal-header">
            <span className="modal-title">{title}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              aria-label="Close"
              data-testid="modal-close"
            >
              ✕
            </Button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}
