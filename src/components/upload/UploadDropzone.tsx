import { useRef, useState } from 'react'
import type { DragEvent, ChangeEvent } from 'react'

interface UploadDropzoneProps {
  onFiles: (files: File[]) => void
  quotaError: string | null
  className?: string
}

export function UploadDropzone({ onFiles, quotaError, className }: UploadDropzoneProps) {
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragActive(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragActive(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) onFiles(files)
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length > 0) onFiles(files)
    // reset so same file can be re-selected
    e.target.value = ''
  }

  return (
    <div data-testid="upload-dropzone-wrapper">
      <div
        className={`dropzone${dragActive ? ' dropzone-active' : ''}${className ? ` ${className}` : ''}`}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        data-testid="upload-dropzone"
        data-drag-active={dragActive}
      >
        <span className="dropzone-icon" aria-hidden="true">📷</span>
        <p className="dropzone-text">
          Drag photos here, or <strong>click to browse</strong>
          <br />
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
            JPEG, PNG, HEIC, GIF
          </span>
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/heic,image/gif"
        style={{ display: 'none' }}
        onChange={handleChange}
        data-testid="upload-file-input"
        aria-label="Upload photos"
      />

      {quotaError && (
        <div className="alert alert-error" style={{ marginTop: 'var(--space-3)' }} data-testid="quota-error">
          {quotaError}
        </div>
      )}
    </div>
  )
}
